import { EN, ZH, type TranslationKey } from "./translations";
import type { CardKind, HomeAssistant } from "./types";

type Locale = "zh" | "en";

export function localize(hass: HomeAssistant | undefined, key: string, values: Record<string, string | number> = {}): string {
  const dictionary = localeOf(hass) === "zh" ? ZH : EN;
  return interpolate(dictionary[key as TranslationKey] ?? EN[key as TranslationKey] ?? key, values);
}

export function localizeStatic(key: string, language: string = defaultStaticLanguage()): string {
  const dictionary = isChinese(language) ? ZH : EN;
  return interpolate(dictionary[key as TranslationKey] ?? EN[key as TranslationKey] ?? key);
}

export function stateText(hass: HomeAssistant | undefined, state: string): string {
  const key = `state.${state}`;
  return hasTranslation(key) ? localize(hass, key) : state;
}

export function domainText(hass: HomeAssistant | undefined, domain: string): string {
  const key = `domain.${domain}`;
  return hasTranslation(key) ? localize(hass, key) : domain;
}

/** 相对时间（刚刚 / N 分钟前 / N 小时前 / N 天前）；无效时间返回空串。 */
export function relativeTime(hass: HomeAssistant | undefined, value: string | undefined, now: number = Date.now()): string {
  const time = value ? Date.parse(value) : Number.NaN;
  if (!Number.isFinite(time)) {
    return "";
  }
  const minutes = Math.max(0, Math.floor((now - time) / 60000));
  if (minutes < 1) {
    return localize(hass, "time.just_now");
  }
  if (minutes < 60) {
    return localize(hass, "time.minutes_ago", { count: minutes });
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return localize(hass, "time.hours_ago", { count: hours });
  }
  return localize(hass, "time.days_ago", { count: Math.floor(hours / 24) });
}

export function cardKey(kind: CardKind, field: "name" | "description" | "label"): TranslationKey {
  return `card.${kind}.${field}` as TranslationKey;
}

function localeOf(hass: HomeAssistant | undefined): Locale {
  const lang = hass?.locale?.language ?? defaultStaticLanguage();
  return isChinese(lang) ? "zh" : "en";
}

function defaultStaticLanguage(): string {
  if (typeof navigator !== "undefined" && typeof navigator.language === "string" && navigator.language.trim()) {
    return navigator.language;
  }
  if (typeof document !== "undefined" && typeof document.documentElement?.lang === "string" && document.documentElement.lang.trim()) {
    return document.documentElement.lang;
  }
  return "en";
}

function hasTranslation(key: string): key is TranslationKey {
  return key in EN;
}

function isChinese(language: string | undefined): boolean {
  return Boolean(language && /^zh\b|^zh-/i.test(language));
}

function interpolate(template: string, values: Record<string, string | number> = {}): string {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}
