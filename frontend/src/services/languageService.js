import { DEFAULT_LANGUAGE } from '../i18n/translations';
import { getProfileOverrides } from './userProfileStore';

export const LANGUAGE_CHANGED_EVENT = 'wfm:language-changed';

export function getLanguagePreference() {
  return getProfileOverrides().language || DEFAULT_LANGUAGE;
}

export function applyLanguage(language = DEFAULT_LANGUAGE) {
  const lang = language || DEFAULT_LANGUAGE;
  const htmlLang = lang.split('-')[0];

  document.documentElement.lang = htmlLang;
  document.documentElement.setAttribute('data-language', lang);

  window.dispatchEvent(
    new CustomEvent(LANGUAGE_CHANGED_EVENT, { detail: { language: lang } }),
  );
}

export function initLanguage() {
  applyLanguage(getLanguagePreference());
}
