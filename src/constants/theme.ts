import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0B1220',
    background: '#F4F1EA',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EFE6D2',
    textSecondary: '#5C6478',
  },
  dark: {
    text: '#F4F1EA',
    background: '#0B1220',
    backgroundElement: '#141D2E',
    backgroundSelected: '#1B2740',
    textSecondary: '#8B93A7',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];

export const Brand = {
  saffron: '#E7A33E',
  stockGreen: '#2BAE7E',
  bizBlue: '#4C7CF2',
  dataViolet: '#8A6FE8',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'Vazirmatn_400Regular',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Vazirmatn_400Regular',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'Vazirmatn_400Regular, sans-serif',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
