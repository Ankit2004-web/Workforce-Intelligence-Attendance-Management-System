import { useTranslation } from '../../context/LanguageContext';
import './ConfirmModal.css';

function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'primary',
  onConfirm,
  onCancel,
}) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="confirm-modal__backdrop" onClick={onCancel} aria-hidden="true" />
      <div className="confirm-modal__dialog">
        <div className="confirm-modal__header">
          <h3 id="confirm-modal-title" className="confirm-modal__title">
            {title}
          </h3>
        </div>
        {message && <p className="confirm-modal__message">{message}</p>}
        <div className="confirm-modal__actions">
          <button type="button" className="confirm-modal__btn confirm-modal__btn--cancel" onClick={onCancel}>
            {cancelLabel ?? t('common.cancel')}
          </button>
          <button
            type="button"
            className={`confirm-modal__btn confirm-modal__btn--${variant}`}
            onClick={onConfirm}
          >
            {confirmLabel ?? t('common.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
