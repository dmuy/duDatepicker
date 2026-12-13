import type { Dictionary, LocaleData } from './types.js';
/** Dictionary defaults */
export declare const DICT_DEFAULTS: Readonly<Dictionary>;
/**
 * Locale: names of the months and days, first day of the week and UI texts
 */
export declare class Locale implements LocaleData {
    months: string[];
    shortMonths: string[];
    days: string[];
    shortDays: string[];
    shorterDays: string[];
    narrowDays: string[];
    firstDay: number;
    dict: Dictionary;
    /**
     * Creates a locale
     * @param months Month names
     * @param shortMonths Short month names; defaults to the first 3 characters of `months`
     * @param days Day names, starting on Sunday
     * @param shortDays Short day names; defaults to the first 3 characters of `days`
     * @param shorterDays Shorter day names; defaults to the first 2 characters of `days`
     * @param firstDay First day of the week (1 - 7; Monday - Sunday)
     * @param dict UI texts; missing ones default to English
     * @param narrowDays Day names shown above the calendar; defaults to `shorterDays`
     */
    constructor(months: string[], shortMonths: string[] | null | undefined, days: string[], shortDays?: string[] | null, shorterDays?: string[] | null, firstDay?: number, dict?: Partial<Dictionary> | null, narrowDays?: string[] | null);
}
/**
 * Returns complete locale data, filling in what a custom locale object leaves out
 * @param data Locale data
 */
export declare function resolveLocale(data: LocaleData): Locale;
/**
 * Locale presets
 */
export declare const presets: {
    /** English */
    en: Locale;
    /** Russian */
    ru: Locale;
    /** Spanish */
    es: Locale;
    /** Turkish */
    tr: Locale;
    /** Persian */
    fa: Locale;
    /** French */
    fr: Locale;
    /** German */
    de: Locale;
    /** Japanese */
    ja: Locale;
    /** Portuguese */
    pt: Locale;
    /** Vietnamese */
    vi: Locale;
    /** Chinese */
    zh: Locale;
};
/** Codes of the locale presets */
export type LocaleCode = keyof typeof presets;
/**
 * Returns the locale preset with the given code
 * @param code Preset code (i.e. `'ru'`)
 */
export declare function getPreset(code: string): Locale | undefined;
/**
 * Resolves the `i18n` option
 * @param value Preset code (i.e. `'ru'`) or locale data
 */
export declare function resolveI18n(value: string | LocaleData): Locale;
/** Locale presets and the `Locale` class, exposed as `duDatepicker.i18n` */
export declare const i18n: Readonly<{
    Locale: typeof Locale;
} & Record<LocaleCode, Locale>>;
