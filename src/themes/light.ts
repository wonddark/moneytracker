import { Theme } from '../types/theme.ts';
import { lightColors } from './colors.ts';

export const lightTheme: Theme = {
  colors: {
    background: lightColors['--color-background'],
    card: lightColors['--gray-3'],
    surface: lightColors['--gray-surface'],
    body: lightColors['--gray-12'],
    primary: lightColors['--teal-10'],
    primaryContrast: lightColors['--teal-contrast'],
    secondary: lightColors['--gray-1'],
    danger: lightColors['--color-danger'],
    dangerContrast: lightColors['--gray-2'],
    muted: lightColors['--gray-11'],
    link: lightColors['--teal-11'],
    border: lightColors['--gray-6'],
    ring: lightColors['--teal-8'],
    overlay: lightColors['--gray-surface'],
    highContrast: lightColors['--teal-a12'],

    backgroundPressed: lightColors['--gray-1'],
    primaryPressed: lightColors['--teal-9'],
    secondaryPressed: lightColors['--gray-2'],
    linkPressed: lightColors['--teal-10'],
    dangerPressed: lightColors['--color-danger-2'],
  },
};
