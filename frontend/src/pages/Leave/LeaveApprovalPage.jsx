import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageHeader } from '../../components';
import LeaveHistoryTable from '../../components/LeaveHistoryTable';
import LeaveApprovalPanel from '../../components/LeaveApprovalPanel';
import LeaveStatusBadge from '../../components/LeaveStatusBadge';
import {
  fetchPendingLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  LEAVE_UPDATED_EVENT,
} from '../../services/leaveService';
import { getAuthSession } from '../../services/authSession';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import LeaveNav from './LeaveNav';
import './leave-shared.css';
import './LeaveApprovalPage.css';

function LeaveApprovalPage() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [modal, setModal] = useState(null);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');
  const [pendingActionId, setPendingActionId] = useState(null);

  const tableColumns = useMemo(
    () => [
      {
        key: 'employeeName',
        label: t('table.employeeName'),
        sortable: true,
        width: '180px',
        render: (row) => (
          <div className="leave-approval-page__employee">
            <span className="leave-approval-page__name">
              {row.employeeName || t('common.notAvailable')}
            </span>
            {row.employeeCode && row.employeeCode !== '—' && (
              <span className="leave-approval-page__code">{row.employeeCode}</span>
            )}
          </div>
        ),
      },
      { key: 'leaveType', label: t('leave.leaveType'), sortable: true },
      {
        key: 'fromDate',
        label: t('table.date'),
        render: (row) => (
          <span>
            {row.fromDate} – {row.toDate}
          </span>
        ),
      },
      { key: 'days', label: t('table.days'), sortable: true, width: '60px' },
      {
        key: 'status',
        label: t('filter.status'),
        sortable: true,
        render: (row) => <LeaveStatusBadge status={row.status} />,
      },
    ],
    [t],
  );

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const pending = await fetchPendingLeaveRequests();
      setRequests(pending);
      setError('');
      setSelectedId((current) => {
        if (current && pending.some((request) => request.id === current)) return current;
        return pending.find((request) => request.status === 'Pending')?.id ?? null;
      });
    } catch (err) {
      setRequests([]);
      setError(getErrorMessage(err, t('leave.loadPendingError')));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadRequests();
    window.addEventListener(LEAVE_UPDATED_EVENT, loadRequests);
    return () => window.removeEventListener(LEAVE_UPDATED_EVENT, loadRequests);
  }, [loadRequests]);

  const selectedRequest = requests.find((request) => request.id === selectedId) || null;
  const pendingCount = requests.filter((request) => request.status === 'Pending').length;

  const getApproverId = () => {
    const approverUserPublicId = getAuthSession()?.user?.userPublicId;
    if (!approverUserPublicId) {
      throw new Error(t('leave.missingApproverId'));
    }
    return approverUserPublicId;
  };

  const handleApprove = async (request) => {
    setIsProcessing(true);
    setActionMessage('');
    try {
      const approverUserPublicId = getApproverId();
      const updated = await approveLeaveRequest(request.id, approverUserPublicId);
      setRequests((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setActionMessage(t('leave.approved'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('leave.approveError')));
    } finally {
      setIsProcessing(false);
    }
  };

  const openModal = (type, request) => {
    setModal(type);
    setPendingActionId(request.id);
    setComment('');
    setCommentError('');
  };

  const handleModalConfirm = async () => {
    if (!comment.trim()) {
      setCommentError(
        modal === 'reject'
          ? t('validation.rejectionCommentRequired')
          : t('validation.escalationCommentRequired'),
      );
      return;
    }

    if (modal === 'escalate') {
      setIsProcessing(true);
      setRequests((prev) =>
        prev.map((item) => {
          if (item.id !== pendingActionId) return item;
          return { ...item, status: 'Escalated', escalationComment: comment.trim() };
        }),
      );
      setIsProcessing(false);
      setModal(null);
      setPendingActionId(null);
      setActionMessage(t('leave.escalatedLocally'));
      return;
    }

    setIsProcessing(true);
    setActionMessage('');
    try {
      const approverUserPublicId = getApproverId();
      const updated = await rejectLeaveRequest(
        pendingActionId,
        approverUserPublicId,
        comment.trim(),
      );
      setRequests((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setActionMessage(t('leave.rejected'));
    } catch (err) {
      setActionMessage(getErrorMessage(err, t('leave.rejectError')));
    } finally {
      setIsProcessing(false);
      setModal(null);
      setPendingActionId(null);
    }
  };

  return (
    <div className="leave-page leave-approval-page">
      <PageHeader
        title={t('leave.approvalTitle')}
        subtitle={t('leave.approvalSubtitle', { count: pendingCount })}
      />

      <LeaveNav />

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="leave-approval-page__toast" role="status">
          {actionMessage}
        </div>
      )}

      <div className="leave-approval-layout">
        <div className="leave-approval-page__table-wrap">
          <div className="leave-approval-page__table-header">
            <h3 className="leave-approval-page__table-title">{t('leave.pendingTitle')}</h3>
            <span className="leave-approval-page__count">
              {t('attendance.totalPending', { total: requests.length, pending: pendingCount })}
            </span>
          </div>
          {loading ? (
            <p>{t('leave.loadingPending')}</p>
          ) : (
            <LeaveHistoryTable
              columns={tableColumns}
              data={requests}
              onRowClick={(row) => setSelectedId(row.id)}
              selectedId={selectedId}
              pageSize={6}
              emptyMessage={t('leave.noApprovalRequests')}
            />
          )}
        </div>

        <LeaveApprovalPanel
          request={selectedRequest}
          onApprove={handleApprove}
          onReject={(request) => openModal('reject', request)}
          onEscalate={(request) => openModal('escalate', request)}
          isProcessing={isProcessing}
        />
      </div>

      {modal && (
        <div className="leave-modal-backdrop" role="dialog" aria-modal="true">
          <div className="leave-modal">
            <h3 className="leave-modal__title">
              {modal === 'reject' ? t('leave.rejectModalTitle') : t('leave.escalateModalTitle')}
            </h3>
            <p className="leave-modal__desc">
              {modal === 'reject' ? t('leave.rejectModalDesc') : t('leave.escalateModalDesc')}
            </p>
            <textarea
              className={`leave-modal__textarea ${commentError ? 'leave-modal__textarea--error' : ''}`}
              placeholder={
                modal === 'reject' ? t('leave.rejectPlaceholder') : t('leave.escalatePlaceholder')
              }
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (commentError) setCommentError('');
              }}
            />
            {commentError && <p className="leave-modal__error">{commentError}</p>}
            <div className="leave-modal__actions">
              <button
                type="button"
                className="leave-btn leave-btn--secondary"
                onClick={() => setModal(null)}
                disabled={isProcessing}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className={`leave-btn ${modal === 'reject' ? 'leave-btn--danger' : 'leave-btn--primary'}`}
                onClick={handleModalConfirm}
                disabled={isProcessing}
              >
                {isProcessing
                  ? t('leave.processing')
                  : modal === 'reject'
                    ? t('leave.confirmReject')
                    : t('leave.confirmEscalate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeaveApprovalPage;
