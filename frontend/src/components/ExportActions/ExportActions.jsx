import ExportIcon from '../ExportIcon';
import { useTranslation } from '../../context/LanguageContext';
import './ExportActions.css';

function ExportActions({
  onGenerate,
  onExportExcel,
  onExportCsv,
  generating = false,
  showPdf = false,
  onExportPdf,
}) {
  const { t } = useTranslation();

  return (
    <div className="export-actions">
      <button
        type="button"
        className="export-actions__btn export-actions__btn--primary"
        onClick={onGenerate}
        disabled={generating}
      >
        {generating ? t('export.generating') : t('export.generateReport')}
      </button>
      <div className="export-actions__group">
        <button type="button" className="export-actions__btn export-actions__btn--secondary" onClick={onExportExcel}>
          <ExportIcon />
          {t('export.excel')}
        </button>
        {showPdf && onExportPdf && (
          <button type="button" className="export-actions__btn export-actions__btn--secondary" onClick={onExportPdf}>
            <ExportIcon />
            {t('export.pdf')}
          </button>
        )}
        {onExportCsv && (
          <button type="button" className="export-actions__btn export-actions__btn--secondary" onClick={onExportCsv}>
            <ExportIcon />
            {t('export.csv')}
          </button>
        )}
      </div>
    </div>
  );
}

export default ExportActions;
