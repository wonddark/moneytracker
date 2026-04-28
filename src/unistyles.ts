import { Theme } from './types/theme.ts';
import { StyleSheet } from 'react-native-unistyles';
import { lightTheme } from './themes/light.ts';
import { darkTheme } from './themes/dark.ts';

type AppThemes = {
  light: Theme;
  dark: Theme;
};

declare module 'react-native-unistyles' {
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  themes: {
    light: lightTheme,
    dark: darkTheme,
  },
  settings: {
    adaptiveThemes: true,
  },
});
