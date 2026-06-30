import { useEffect, useRef } from 'react';
import { useTranslation } from '../../context/LanguageContext';
import './ShiftExportMenu.css';

function ShiftExportMenu({ isOpen, onClose, onExport }) {
  const { t } = useTranslation();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) onClose();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const options = [
    { id: 'pdf', label: t('shift.export.pdf') },
    { id: 'excel', label: t('shift.export.excel') },
    { id: 'csv', label: t('shift.export.csv') },
    { id: 'print', label: t('shift.action.print') },
  ];

  return (
    <div className="shift-export-menu" ref={menuRef} role="menu">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="shift-export-menu__item"
          role="menuitem"
          onClick={() => {
            onExport(option.id);
            onClose();
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default ShiftExportMenu;
