import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components';
import AttendanceTable from '../../components/AttendanceTable';
import ApprovalPanel from '../../components/ApprovalPanel';
import AttendanceStatusBadge from '../../components/AttendanceStatusBadge';
import {
  fetchPendingCorrections,
  approveCorrection,
  rejectCorrection,
} from '../../services/attendanceService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import AttendanceNav from './AttendanceNav';
import './attendance-shared.css';
import './AttendanceApprovalPage.css';

function AttendanceApprovalPage() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const tableColumns = useMemo(
    () => [
      {
        key: 'employeeName',
        label: t('attendance.approval.employee'),
        sortable: true,
        render: (row) => (
          <div className="attendance-approval-page__employee">
            <span className="attendance-approval-page__name">{row.employeeName}</span>
            <span className="attendance-approval-page__code">{row.employeeCode}</span>
          </div>
        ),
      },
      { key: 'attendanceDate', label: t('table.date'), sortable: true, width: '110px' },
      {
        key: 'requestedChange',
        label: t('attendance.approval.requestedChange'),
        render: (row) => (
          <span className="attendance-approval-page__change">{row.requestedChange}</span>
        ),
      },
      {
        key: 'status',
        label: t('filter.status'),
        sortable: true,
        render: (row) => <AttendanceStatusBadge status={row.status} />,
      },
    ],
    [t],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const corrections = await fetchPendingCorrections();
        if (!cancelled) {
          setRequests(corrections);
          setSelectedId(corrections[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, t('attendance.loadCorrectionsError')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t]);

  const selectedRequest = requests.find((r) => r.id === selectedId) || null;
  const pendingRequests = requests.filter((r) => r.status === 'Pending');

  const handleApprove = async (request) => {
    setIsProcessing(true);
    setError('');
    try {
      await approveCorrection(request.id);
      setRequests((prev) =>
        prev.map((item) => (item.id === request.id ? { ...item, status: 'Approved' } : item)),
      );
    } catch (err) {
      setError(getErrorMessage(err, t('attendance.approveError')));
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmReject = async () => {
    if (!selectedRequest) return;
    if (!rejectReason.trim()) {
      setRejectError(t('validation.rejectionReasonRequired'));
      return;
    }
    setIsProcessing(true);
    setError('');
    try {
      await rejectCorrection(selectedRequest.id, rejectReason.trim());
      setRequests((prev) =>
        prev.map((item) => (
          item.id === selectedRequest.id
            ? { ...item, status: 'Rejected', rejectReason: rejectReason.trim() }
            : item
        )),
      );
      setShowRejectModal(false);
      setRejectReason('');
      setRejectError('');
    } catch (err) {
      setRejectError(getErrorMessage(err, t('attendance.rejectError')));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="att-page attendance-approval-page">
      <PageHeader
        title={t('attendance.approvalTitle')}
        subtitle={t('attendance.approvalSubtitle', { count: pendingRequests.length })}
      />

      <AttendanceNav />
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      <div className="att-approval-layout">
        <div className="attendance-approval-page__table-wrap">
          <div className="att-card attendance-approval-page__table-header">
            <h3 className="att-card__title">{t('attendance.pendingRequests')}</h3>
            <span className="attendance-approval-page__count">
              {t('attendance.totalPending', { total: requests.length, pending: pendingRequests.length })}
            </span>
          </div>
          <AttendanceTable
            columns={tableColumns}
            data={loading ? [] : requests}
            onRowClick={(row) => setSelectedId(row.id)}
            selectedId={selectedId}
            pageSize={6}
            emptyMessage={loading ? t('attendance.loadingCorrections') : t('attendance.noCorrections')}
          />
        </div>

        <ApprovalPanel
          request={selectedRequest}
          onApprove={handleApprove}
          onReject={() => setShowRejectModal(true)}
          isProcessing={isProcessing}
          rejectError={rejectError}
        />
      </div>

      {showRejectModal && (
        <div className="att-modal-backdrop" role="dialog" aria-modal="true">
          <div className="att-modal">
            <h3 className="att-modal__title">{t('attendance.rejectModalTitle')}</h3>
            <p className="att-modal__desc">
              {t('attendance.rejectModalDesc')}
            </p>
            <textarea
              className={`att-modal__textarea ${rejectError ? 'att-modal__textarea--error' : ''}`}
              placeholder={t('attendance.rejectPlaceholder')}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                if (rejectError) setRejectError('');
              }}
            />
            {rejectError && <p className="att-modal__error">{rejectError}</p>}
            <div className="att-modal__actions">
              <button
                type="button"
                className="att-btn att-btn--secondary"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectError('');
                  setRejectReason('');
                }}
                disabled={isProcessing}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="att-btn att-btn--danger"
                onClick={confirmReject}
                disabled={isProcessing}
              >
                {isProcessing ? t('attendance.rejecting') : t('attendance.confirmReject')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AttendanceApprovalPage;
