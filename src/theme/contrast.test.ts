import { CATEGORY_COLORS } from '@/features/categories/schemas/category-schema';

import { colors } from '.';

// WCAG relative luminance.
const luminance = (hex: string) => {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (a: string, b: string) => {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

it.each([
  ['text', colors.text, colors.background],
  ['muted text', colors.textMuted, colors.background],
  ['error text', colors.danger, colors.background],
  ['primary button', colors.onPrimary, colors.primary],
  ['secondary button', colors.primary, colors.background],
])('%s meets AA for text', (_name, foreground, background) => {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
});

const graphics: [string, string][] = [
  ['input border', colors.border],
  ...CATEGORY_COLORS.map((color): [string, string] => [color.label, color.value]),
];

it.each(graphics)('%s meets AA for graphics', (_name, color) => {
  expect(contrast(color, colors.background)).toBeGreaterThanOrEqual(3);
});
