import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files - using require for JSON in Next.js
const enCommon = require('../public/locales/en/common.json');
const hiCommon = require('../public/locales/hi/common.json');
const urCommon = require('../public/locales/ur/common.json');
const teCommon = require('../public/locales/te/common.json');

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'ur', 'te'],
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: {
        common: enCommon,
      },
      hi: {
        common: hiCommon,
      },
      ur: {
        common: urCommon,
      },
      te: {
        common: teCommon,
      },
    },
    defaultNS: 'common',
    // Suppress missing key warnings in production
    debug: false,
    // Return the key if translation is missing instead of showing both languages
    returnEmptyString: false,
    returnNull: false,
    // Use fallback language gracefully - only use fallback, don't concatenate
    fallbackNS: false,
    // Don't save missing keys
    saveMissing: false,
  });

export default i18n;

