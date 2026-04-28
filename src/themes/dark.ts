import { Theme } from '../types/theme.ts';
import { darkColors } from './colors.ts';

export const darkTheme: Theme = {
  colors: {
    background: darkColors['--color-background'],
    card: darkColors['--gray-3'],
    surface: darkColors['--gray-surface'],
    body: darkColors['--gray-12'],
    primary: darkColors['--teal-10'],
    primaryContrast: darkColors['--teal-contrast'],
    secondary: darkColors['--gray-3'],
    danger: darkColors['--color-danger'],
    dangerContrast: darkColors['--gray-2'],
    muted: darkColors['--gray-11'],
    link: darkColors['--teal-11'],
    border: darkColors['--gray-6'],
    ring: darkColors['--teal-8'],
    overlay: darkColors['--gray-surface'],
    highContrast: darkColors['--teal-a12'],

    backgroundPressed: darkColors['--gray-1'],
    primaryPressed: darkColors['--teal-9'],
    secondaryPressed: darkColors['--gray-2'],
    linkPressed: darkColors['--teal-10'],
    dangerPressed: darkColors['--color-danger-2'],
  },
};
