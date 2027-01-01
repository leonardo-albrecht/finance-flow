export const colors = {
  primary: '#14532d',
  onPrimary: '#ffffff',
  background: '#ffffff',
  text: '#111827',
  textMuted: '#4b5563',
  border: '#6b7280',
  danger: '#b91c1c',
  track: '#e5e7eb',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 } as const;

export const radius = { md: 10 } as const;

export const typography = {
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 16 },
  label: { fontSize: 14, fontWeight: '600' },
} as const;

export const minTouchTarget = 48;
