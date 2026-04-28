import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { createLanguageDetector } from 'react-native-localization-settings';
import locale_en from './src/locales/en.ts';
import locale_es from './src/locales/es.ts';

const resources = {
  en: locale_en,
  'en-au': locale_en,
  'en-bz': locale_en,
  'en-ca': locale_en,
  'en-ie': locale_en,
  'en-jm': locale_en,
  'en-nz': locale_en,
  'en-za': locale_en,
  'en-tt': locale_en,
  'en-gb': locale_en,
  'en-us': locale_en,
  es: locale_es,
  'es-ar': locale_es,
  'es-bo': locale_es,
  'es-cl': locale_es,
  'es-co': locale_es,
  'es-cr': locale_es,
  'es-do': locale_es,
  'es-ec': locale_es,
  'es-sv': locale_es,
  'es-gt': locale_es,
  'es-hn': locale_es,
  'es-mx': locale_es,
  'es-ni': locale_es,
  'es-pa': locale_es,
  'es-py': locale_es,
  'es-pe': locale_es,
  'es-pr': locale_es,
  'es-uy': locale_es,
  'es-ve': locale_es,
};

const languageDetector = createLanguageDetector({});

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  })
  .finally();

export default i18n;
