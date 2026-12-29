import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { en } from './locales/en';
import { he } from './locales/he';
import { ru } from './locales/ru';
import type { UiLang } from './types';

const KEY = 'zoheret.lang';
export const UI_LANGS: { code: UiLang; label: string }[] = [
  { code: 'he', label: 'עברית' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];
const isLang = (v: string | null): v is UiLang => v === 'he' || v === 'ru' || v === 'en';
const saved = localStorage.getItem(KEY);

// Hebrew is the main language: it is used until the person chooses another one
i18n.use(initReactI18next).init({
  resources: { he: { translation: he }, ru: { translation: ru }, en: { translation: en } },
  lng: isLang(saved) ? saved : 'he',
  fallbackLng: 'he',
  interpolation: { escapeValue: false },
});

export function setLang(lang: UiLang) {
  localStorage.setItem(KEY, lang);
  void i18n.changeLanguage(lang);
}
export const useLang = () => useTranslation().i18n.language as UiLang;
export const dirOf = (lang: UiLang) => (lang === 'he' ? 'rtl' : 'ltr') as 'rtl' | 'ltr';
