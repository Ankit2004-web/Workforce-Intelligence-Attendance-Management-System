import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { searchGlobal } from '../../services/globalSearchService';
import { getErrorMessage } from '../../services/apiUtils';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';
import { useDropdownClickOutside, useHeaderDropdownPosition } from '../../hooks/useHeaderDropdownPosition';
import './GlobalSearch.css';

function GlobalSearch() {
  const navigate = useNavigate();
  const { roleCode, dashboardRoute } = useRoleAccess();
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bestMatch, setBestMatch] = useState(null);
  const panelStyle = useHeaderDropdownPosition(containerRef, open && query.trim().length >= 2, { align: 'left', gap: 6 });

  useDropdownClickOutside([containerRef, panelRef], open, () => setOpen(false));

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setBestMatch(null);
      setError('');
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError('');
    const timer = window.setTimeout(async () => {
      try {
        const data = await searchGlobal(term, { roleCode, dashboardRoute });
        setBestMatch(data.bestMatch);
        setOpen(true);
      } catch (err) {
        setError(getErrorMessage(err, t('search.failed')));
        setBestMatch(null);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query, roleCode, dashboardRoute, t]);

  const hasQuery = query.trim().length >= 2;

  const openResult = (result) => {
    if (!result?.path) return;
    setOpen(false);
    setQuery('');
    navigate(result.path);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    if (bestMatch) {
      openResult(bestMatch);
      return;
    }
    setOpen(true);
  };

  return (
    <div className="global-search" ref={containerRef}>
      <form className="global-search__form" onSubmit={handleSubmit} role="search">
        <svg
          className="global-search__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="search"
          className="global-search__input"
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (hasQuery) setOpen(true);
          }}
          aria-label={t('search.aria')}
          aria-expanded={open}
          aria-controls="global-search-results"
          autoComplete="off"
        />
      </form>

      {open && hasQuery && panelStyle && createPortal(
        <div
          ref={panelRef}
          id="global-search-results"
          className="global-search__panel global-search__panel--portal"
          style={panelStyle}
          role="listbox"
        >
          {loading && <p className="global-search__message">{t('search.finding')}</p>}
          {!loading && error && <p className="global-search__message global-search__message--error">{error}</p>}
          {!loading && !error && !bestMatch && (
            <p className="global-search__message">{t('search.noMatch', { query: query.trim() })}</p>
          )}

          {!loading && !error && bestMatch && (
            <button
              type="button"
              className="global-search__best-match"
              onClick={() => openResult(bestMatch)}
            >
              <span className="global-search__best-label">{t('search.bestMatch')}</span>
              <span className="global-search__item-type">
                {bestMatch.typeLabelKey ? t(bestMatch.typeLabelKey, bestMatch.typeLabel) : bestMatch.typeLabel}
              </span>
              <span className="global-search__item-title">{bestMatch.title}</span>
              <span className="global-search__item-meta">{bestMatch.subtitle}</span>
              <span className="global-search__hint">{t('search.pressEnter')}</span>
            </button>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}

export default GlobalSearch;
