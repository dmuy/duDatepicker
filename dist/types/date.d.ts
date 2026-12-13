import type { LocaleData } from './types.js';
/**
 * Returns the date at midnight
 * @param date Date
 */
export declare function startOfDay(date: Date): Date;
/** Returns today's date at midnight */
export declare function today(): Date;
/**
 * Returns the number of days in the month
 * @param year Year
 * @param month Month (0 - 11)
 */
export declare function daysInMonth(year: number, month: number): number;
/**
 * Returns `true` if both dates are on the same day
 * @param a Date
 * @param b Date
 */
export declare function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean;
/**
 * Returns `true` if the value is a valid `Date`
 * @param value Value to check
 */
export declare function isValidDate(value: unknown): value is Date;
/**
 * Returns the date `days` days after the given date
 * @param date Date
 * @param days Number of days; negative to go back
 */
export declare function addDays(date: Date, days: number): Date;
/**
 * Returns the same day `months` months after the given date, clamped to the end of the month
 * @param date Date
 * @param months Number of months; negative to go back
 */
export declare function addMonths(date: Date, months: number): Date;
/**
 * Returns the number of days from one date to another
 * @param from Date
 * @param to Date
 */
export declare function daysBetween(from: Date, to: Date): number;
/**
 * Formats a date
 * @param date Date
 * @param format Date format (i.e. `mm/dd/yyyy`)
 * @param locale Locale of month and day names
 * @param yearOffset Years added to the displayed year (i.e. `543` for the Buddhist Era)
 */
export declare function formatDate(date: Date, format: string, locale: LocaleData, yearOffset?: number): string;
/**
 * Parses a date string. A format without a day (i.e. `mmmm yyyy`) gives the first of the month,
 * and one without a month (i.e. `yyyy`) January
 * @param value Date string
 * @param format Date format of the string
 * @param locale Locale of month and day names
 * @param yearOffset Years added to the displayed year (i.e. `543` for the Buddhist Era), taken off the parsed year
 * @returns The date, or `null` if the string doesn't match the format or isn't a valid date
 */
export declare function parseDate(value: string, format: string, locale: LocaleData, yearOffset?: number): Date | null;
/**
 * Splits a date range string into its two dates. The delimiter may also appear in the dates
 * themselves (i.e. `yyyy-mm-dd` with `-`), so every occurrence is tried until both halves are valid dates
 * @param value Range string
 * @param delimiter Delimiter between the dates
 * @param parse Date parser
 * @returns The two dates, or `null` if the string isn't a valid range
 */
export declare function splitRange(value: string, delimiter: string, parse: (value: string) => Date | null): [Date, Date] | null;
