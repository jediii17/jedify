/**
 * Jedify Constants
 * Default configuration values and type definitions.
 */

export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning',
  DEFAULT: 'default',
};

export const POSITIONS = {
  CENTER: 'center',
  TOP: 'top',
  BOTTOM: 'bottom',
  TOP_RIGHT: 'top-right',
  TOP_LEFT: 'top-left',
  BOTTOM_RIGHT: 'bottom-right',
  BOTTOM_LEFT: 'bottom-left',
};

export const ORDERING = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
};

export const DEFAULTS = {
  duration: 3000,
  dismissible: true,
  position: POSITIONS.BOTTOM_RIGHT,
  order: ORDERING.OLDEST,
  visibleCount: 5,
  type: TOAST_TYPES.DEFAULT,
};

/**
 * SVG icon paths for each toast type.
 * Custom modern icons designed for a premium Dynamic Island feel.
 */
export const ICONS = {
  [TOAST_TYPES.SUCCESS]: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 6L9 17L4 12" />
      </svg>`,
  [TOAST_TYPES.ERROR]: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>`,
  [TOAST_TYPES.INFO]: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>`,
  [TOAST_TYPES.WARNING]: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>`,
  [TOAST_TYPES.DEFAULT]: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>`,
};
