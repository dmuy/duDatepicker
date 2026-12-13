import type { LocaleData } from './types.js'

/** Format tokens; text in square brackets is kept as is */
const TOKENS = /\[([^\]]*)\]|yyyy|yy|mmmm|mmm|mm|m|DD|D|dd|d/g

/**
 * Returns the date at midnight
 * @param date Date
 */
export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Returns today's date at midnight */
export function today(): Date {
    return startOfDay(new Date())
}

/**
 * Returns the number of days in the month
 * @param year Year
 * @param month Month (0 - 11)
 */
export function daysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate()
}

/**
 * Returns `true` if both dates are on the same day
 * @param a Date
 * @param b Date
 */
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
    return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/**
 * Returns `true` if the value is a valid `Date`
 * @param value Value to check
 */
export function isValidDate(value: unknown): value is Date {
    return value instanceof Date && !isNaN(value.getTime())
}

/**
 * Returns the date `days` days after the given date
 * @param date Date
 * @param days Number of days; negative to go back
 */
export function addDays(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/**
 * Returns the same day `months` months after the given date, clamped to the end of the month
 * @param date Date
 * @param months Number of months; negative to go back
 */
export function addMonths(date: Date, months: number): Date {
    const first = new Date(date.getFullYear(), date.getMonth() + months, 1)

    return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), daysInMonth(first.getFullYear(), first.getMonth())))
}

/**
 * Returns the number of days from one date to another
 * @param from Date
 * @param to Date
 */
export function daysBetween(from: Date, to: Date): number {
    // rounded, as a day across a daylight saving change is not 24 hours long
    return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 864e5)
}

/**
 * Formats a date
 * @param date Date
 * @param format Date format (i.e. `mm/dd/yyyy`)
 * @param locale Locale of month and day names
 * @param yearOffset Years added to the displayed year (i.e. `543` for the Buddhist Era)
 */
export function formatDate(date: Date, format: string, locale: LocaleData, yearOffset = 0): string {
    const day = date.getDate(), month = date.getMonth(), year = date.getFullYear() + yearOffset

    return format.replace(TOKENS, (token: string, literal?: string) => {
        if (literal !== undefined) return literal

        switch (token) {
            case 'd': return String(day)
            case 'dd': return pad(day)
            case 'D': return locale.shortDays[date.getDay()]
            case 'DD': return locale.days[date.getDay()]
            case 'm': return String(month + 1)
            case 'mm': return pad(month + 1)
            case 'mmm': return locale.shortMonths[month]
            case 'mmmm': return locale.months[month]
            case 'yy': return pad(year % 100)
            default: return String(year)
        }
    })
}

/**
 * Parses a date string. A format without a day (i.e. `mmmm yyyy`) gives the first of the month,
 * and one without a month (i.e. `yyyy`) January
 * @param value Date string
 * @param format Date format of the string
 * @param locale Locale of month and day names
 * @param yearOffset Years added to the displayed year (i.e. `543` for the Buddhist Era), taken off the parsed year
 * @returns The date, or `null` if the string doesn't match the format or isn't a valid date
 */
export function parseDate(value: string, format: string, locale: LocaleData, yearOffset = 0): Date | null {
    const parts: string[] = []
    let pattern = '', last = 0

    format.replace(TOKENS, (token: string, literal: string | undefined, offset: number) => {
        pattern += escapeRegExp(format.substring(last, offset))
        pattern += literal !== undefined ? escapeRegExp(literal) : tokenPattern(token, locale)
        last = offset + token.length

        if (literal === undefined) parts.push(token)

        return token
    })

    pattern += escapeRegExp(format.substring(last))

    const match = new RegExp(`^\\s*${pattern}\\s*$`, 'i').exec(value)

    if (!match) return null

    const has = (...tokens: string[]) => parts.some(token => tokens.indexOf(token) >= 0)
    let year = NaN, month = has('mmmm', 'mmm', 'mm', 'm') ? NaN : 1, day = has('dd', 'd') ? NaN : 1

    parts.forEach((token, i) => {
        const text = match[i + 1]

        switch (token) {
            case 'yyyy': year = Number(text) - yearOffset; break
            case 'yy': year = expandYear(Number(text), yearOffset) - yearOffset; break
            case 'mmmm': month = indexOfName(locale.months, text) + 1; break
            case 'mmm': month = indexOfName(locale.shortMonths, text) + 1; break
            case 'mm':
            case 'm': month = Number(text); break
            case 'dd':
            case 'd': day = Number(text); break
            // day names carry no information the date doesn't already have
        }
    })

    if (isNaN(year) || isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month - 1))
        return null

    const date = new Date(year, month - 1, day)

    // years 0 - 99 would otherwise map to 1900 - 1999
    if (year < 100) date.setFullYear(year)

    return date
}

/**
 * Splits a date range string into its two dates. The delimiter may also appear in the dates
 * themselves (i.e. `yyyy-mm-dd` with `-`), so every occurrence is tried until both halves are valid dates
 * @param value Range string
 * @param delimiter Delimiter between the dates
 * @param parse Date parser
 * @returns The two dates, or `null` if the string isn't a valid range
 */
export function splitRange(value: string, delimiter: string, parse: (value: string) => Date | null): [Date, Date] | null {
    if (!delimiter) return null

    for (let i = value.indexOf(delimiter); i >= 0; i = value.indexOf(delimiter, i + 1)) {
        const from = parse(value.substring(0, i)), to = parse(value.substring(i + delimiter.length))

        if (from && to) return [from, to]
    }

    return null
}

/**
 * Zero-pads a number to two digits
 * @param value Number to pad
 */
function pad(value: number): string {
    return value < 10 ? `0${value}` : String(value)
}

/**
 * Expands a 2-digit year to the year it ends in within 1969 - 2068 (00 - 68 to 2000 - 2068, 69 - 99 to 1969 - 1999),
 * or within that span moved by the year offset (2512 - 2611 in the Buddhist Era)
 * @param year 2-digit year
 * @param yearOffset Years added to the displayed year
 */
function expandYear(year: number, yearOffset: number): number {
    const first = 1969 + yearOffset

    return first + (year - (first % 100) + 100) % 100
}

/**
 * Returns the regular expression group matching a format token
 * @param token Format token
 * @param locale Locale of month and day names
 */
function tokenPattern(token: string, locale: LocaleData): string {
    switch (token) {
        case 'yyyy': return '(\\d{4})'
        case 'yy': return '(\\d{2})'
        case 'mmmm': return namesPattern(locale.months)
        case 'mmm': return namesPattern(locale.shortMonths)
        case 'D': return namesPattern(locale.shortDays)
        case 'DD': return namesPattern(locale.days)
        // `mm` and `dd` also accept a single digit
        default: return '(\\d{1,2})'
    }
}

/**
 * Returns a group matching any of the names, longest first so that one name's prefix doesn't win
 * @param names Names to match
 */
function namesPattern(names: string[]): string {
    return `(${names.slice().sort((a, b) => b.length - a.length).map(escapeRegExp).join('|')})`
}

/**
 * Returns the index of the name, ignoring case
 * @param names Names
 * @param name Name to look up
 */
function indexOfName(names: string[], name: string): number {
    const lower = name.toLowerCase()

    return names.findIndex(n => n.toLowerCase() === lower)
}

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
