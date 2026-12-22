import { en } from './en';
import { ar } from './ar';
import type { Language, LocalizedText } from '../types';

export const translations = {
  en,
  ar,
} as const;

export function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`
  );
}

export function pickLocalized(text: LocalizedText, lang: Language): string {
  return text[lang] || text.en;
}
