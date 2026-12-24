/**
 * Monochrome palette, same as the partner and admin websites (zinc scale,
 * apps/admin/src/app/globals.css). Token names are kept from the old navy/blue
 * palette so screens didn't change: navy/blue = zinc-900 ink and buttons.
 */
export const C = {
  navy: '#18181b',
  blue: '#18181b',
  blueDark: '#09090b',
  sky: '#a1a1aa',
  ice: '#f4f4f5',
  white: '#ffffff',
  canvas: '#f5f5f5',
  line: '#e4e4e7',
  muted: '#71717a',
  good: '#0f9d58',
  warn: '#b45309',
  bad: '#c0392b',
} as const;

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const R = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

/** Apple/Google minimum touch target. Smaller visuals reach it with hitSlop. */
export const TAP = 44;

/**
 * Content column: full width on phones, capped and centred on tablets so cards
 * and lines of text don't stretch across a 1024pt iPad.
 */
export const column = { width: '100%', maxWidth: 720, alignSelf: 'center' } as const;

/**
 * Ceiling for system font scaling on UI chrome (tabs, buttons, chips, badges).
 * Body text is left uncapped so large-text users still get large text.
 */
export const CHROME_FONT_SCALE = 1.35;

/**
 * Floating capsule tab bar: white fill, thin zinc line, faint shadow (the
 * monochrome workspace has no heavy shadows).
 */
export const capsule = {
  backgroundColor: C.white,
  borderRadius: R.pill,
  borderWidth: 1,
  borderColor: C.line,
  shadowColor: '#000000',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Soft card shadow that reads the same on both platforms. */
export const card = {
  backgroundColor: C.white,
  borderRadius: R.lg,
  borderWidth: 1,
  borderColor: C.line,
  shadowColor: '#000000',
  shadowOpacity: 0.04,
  shadowRadius: 2,
  shadowOffset: { width: 0, height: 1 },
  elevation: 1,
} as const;
