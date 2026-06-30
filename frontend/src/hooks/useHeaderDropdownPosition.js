import { useEffect, useLayoutEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 480;

function getHeaderOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-height').trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 64;
}

function getDropdownZIndex() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--z-dropdown').trim();
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 9999;
}

function getPageInset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--page-padding-inline').trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 16;
}

/**
 * Positions header dropdown panels with fixed coordinates and portals them above page content.
 */
export function useHeaderDropdownPosition(anchorRef, open, options = {}) {
  const { align = 'right', gap = 8, width } = options;
  const [style, setStyle] = useState(null);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      setStyle(null);
      return undefined;
    }

    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
      const inset = getPageInset();
      const zIndex = getDropdownZIndex();

      if (isMobile && align === 'right') {
        setStyle({
          position: 'fixed',
          top: getHeaderOffset(),
          left: inset,
          right: inset,
          width: 'auto',
          zIndex,
        });
        return;
      }

      const next = {
        position: 'fixed',
        top: rect.bottom + gap,
        zIndex,
      };

      if (align === 'right') {
        next.right = Math.max(0, window.innerWidth - rect.right);
        if (width) next.width = width;
      } else {
        next.left = rect.left;
        next.width = rect.width;
      }

      setStyle(next);
    };

    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, open, align, gap, width]);

  return style;
}

export function useDropdownClickOutside(refs, open, onClose) {
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      const clickedInside = refs.some((ref) => ref.current?.contains(event.target));
      if (!clickedInside) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [refs, open, onClose]);
}
