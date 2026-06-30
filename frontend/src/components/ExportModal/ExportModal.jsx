import { useState, useEffect } from 'react';
import { useTranslation } from '../../context/LanguageContext';
import './ExportModal.css';

const FORMAT_KEYS = [
  { id: 'excel', labelKey: 'export.formatExcel', icon: '📊' },
  { id: 'csv', labelKey: 'export.formatCsv', icon: '📋' },
];

function ExportModal({ isOpen, onClose, onExport, reportType, defaultDateFrom, defaultDateTo, showPdf = false }) {
  const { t } = useTranslation();
  const [format, setFormat] = useState('excel');
  const [fileName, setFileName] = useState('');
  const [dateFrom, setDateFrom] = useState(defaultDateFrom || '');
  const [dateTo, setDateTo] = useState(defaultDateTo || '');

  useEffect(() => {
    if (isOpen) {
      const slug = reportType?.toLowerCase().replace(/\s+/g, '-') || 'report';
      setFileName(`${slug}-${new Date().toISOString().slice(0, 10)}`);
      setDateFrom(defaultDateFrom || '');
      setDateTo(defaultDateTo || '');
    }
  }, [isOpen, reportType, defaultDateFrom, defaultDateTo]);

  if (!isOpen) return null;

  const formatOptions = showPdf
    ? [...FORMAT_KEYS, { id: 'pdf', labelKey: 'export.formatPdf', icon: '📄' }]
    : FORMAT_KEYS;

  const handleExport = () => {
    onExport?.({ format, fileName, reportType, dateFrom, dateTo });
    onClose();
  };

  const formatLabel = format === 'excel' ? 'Excel' : format === 'pdf' ? 'PDF' : 'CSV';

  return (
    <div className="export-modal" role="dialog" aria-modal="true" aria-labelledby="export-modal-title">
      <div className="export-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="export-modal__dialog">
        <div className="export-modal__header">
          <h3 id="export-modal-title" className="export-modal__title">{t('export.modalTitle')}</h3>
          <button type="button" className="export-modal__close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <div className="export-modal__body">
          <div className="export-modal__field">
            <span className="export-modal__label">{t('export.format')}</span>
            <div className="export-modal__formats">
              {formatOptions.map((f) => (
                <label key={f.id} className={`export-modal__format ${format === f.id ? 'export-modal__format--active' : ''}`}>
                  <input
                    type="radio"
                    name="export-format"
                    value={f.id}
                    checked={format === f.id}
                    onChange={() => setFormat(f.id)}
                  />
                  <span className="export-modal__format-icon">{f.icon}</span>
                  <span className="export-modal__format-label">{t(f.labelKey)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="export-modal__field">
            <label htmlFor="export-filename" className="export-modal__label">{t('export.fileName')}</label>
            <input
              id="export-filename"
              type="text"
              className="export-modal__input"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
            />
          </div>

          <div className="export-modal__field">
            <label htmlFor="export-type" className="export-modal__label">{t('export.reportType')}</label>
            <input
              id="export-type"
              type="text"
              className="export-modal__input export-modal__input--readonly"
              value={reportType || ''}
              readOnly
            />
          </div>

          <div className="export-modal__row">
            <div className="export-modal__field">
              <label htmlFor="export-from" className="export-modal__label">{t('filter.dateFrom')}</label>
              <input
                id="export-from"
                type="date"
                className="export-modal__input"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="export-modal__field">
              <label htmlFor="export-to" className="export-modal__label">{t('filter.dateTo')}</label>
              <input
                id="export-to"
                type="date"
                className="export-modal__input"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="export-modal__footer">
          <button type="button" className="export-modal__btn export-modal__btn--cancel" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="button" className="export-modal__btn export-modal__btn--export" onClick={handleExport}>
            {t('export.exportButton', { format: formatLabel })}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExportModal;
