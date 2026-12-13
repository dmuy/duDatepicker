import { describe, expect, it } from 'vitest'
import { formatDate, parseDate, splitRange, addMonths } from './date.js'
import { presets } from './i18n.js'

const en = presets.en, de = presets.de, ymd = (d: Date | null) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()]

describe('formatDate', () => {
    const date = new Date(2026, 7, 17) // Monday

    it('formats every token', () => {
        expect(formatDate(date, 'mm/dd/yyyy', en)).toBe('08/17/2026')
        expect(formatDate(new Date(2026, 0, 5), 'm/d/yy', en)).toBe('1/5/26')
        expect(formatDate(date, 'DD, mmmm d, yyyy', en)).toBe('Monday, August 17, 2026')
        expect(formatDate(date, 'D, mmm d', en)).toBe('Mon, Aug 17')
        expect(formatDate(new Date(2005, 0, 1), 'yy', en)).toBe('05')
    })

    it('keeps text in square brackets', () => {
        expect(formatDate(date, 'd [de] mmmm [de] yyyy', presets.es)).toBe('17 de agosto de 2026')
    })
})

describe('parseDate', () => {
    it('parses numeric formats, with or without padding', () => {
        expect(ymd(parseDate('08/17/2026', 'mm/dd/yyyy', en))).toEqual([2026, 8, 17])
        expect(ymd(parseDate('8/7/2026', 'mm/dd/yyyy', en))).toEqual([2026, 8, 7])
        expect(ymd(parseDate('2026-08-17', 'yyyy-mm-dd', en))).toEqual([2026, 8, 17])
        expect(ymd(parseDate('17.8.2026', 'd.m.yyyy', en))).toEqual([2026, 8, 17])
    })

    it('parses month names without relying on Date parsing', () => {
        expect(ymd(parseDate('Jan 22, 2025', 'mmm dd, yyyy', en))).toEqual([2025, 1, 22])
        expect(ymd(parseDate('20-Oct-2022', 'dd-mmm-yyyy', en))).toEqual([2022, 10, 20])
        expect(ymd(parseDate('August 2, 2020', 'mmmm d, yyyy', en))).toEqual([2020, 8, 2])
        expect(ymd(parseDate('march 3, 2020', 'mmmm d, yyyy', en))).toEqual([2020, 3, 3])
        expect(ymd(parseDate('3. März 2020', 'd. mmmm yyyy', de))).toEqual([2020, 3, 3])
        expect(ymd(parseDate('3 Juni 2020', 'd mmm yyyy', de))).toEqual([2020, 6, 3])
    })

    it('skips day names', () => {
        expect(ymd(parseDate('Monday, August 17, 2026', 'DD, mmmm d, yyyy', en))).toEqual([2026, 8, 17])
    })

    it('maps 2-digit years to 1969 - 2068', () => {
        expect(ymd(parseDate('01/02/25', 'mm/dd/yy', en))).toEqual([2025, 1, 2])
        expect(ymd(parseDate('01/02/85', 'mm/dd/yy', en))).toEqual([1985, 1, 2])
    })

    it('rejects strings that are not valid dates in the format', () => {
        expect(parseDate('', 'mm/dd/yyyy', en)).toBeNull()
        expect(parseDate('13/01/2026', 'mm/dd/yyyy', en)).toBeNull()
        expect(parseDate('02/30/2026', 'mm/dd/yyyy', en)).toBeNull()
        expect(parseDate('2026-08-17', 'mm/dd/yyyy', en)).toBeNull()
        expect(parseDate('Foo 1, 2026', 'mmm d, yyyy', en)).toBeNull()
    })
})

describe('splitRange', () => {
    const parse = (v: string) => parseDate(v, 'yyyy-mm-dd', en)

    it('splits on the delimiter even when the format contains it', () => {
        const range = splitRange('2026-08-01-2026-08-05', '-', parse)

        expect(range && range.map(ymd)).toEqual([[2026, 8, 1], [2026, 8, 5]])
        expect(splitRange('2026-08-01', '-', parse)).toBeNull()
    })
})

describe('addMonths', () => {
    it('clamps to the end of the month', () => {
        expect(ymd(addMonths(new Date(2026, 0, 31), 1))).toEqual([2026, 2, 28])
        expect(ymd(addMonths(new Date(2026, 0, 31), -12))).toEqual([2025, 1, 31])
    })
})

describe('year offset (Buddhist Era)', () => {
    it('formats and parses years 543 years ahead', () => {
        expect(formatDate(new Date(2026, 7, 17), 'dd/mm/yyyy', en, 543)).toBe('17/08/2569')
        expect(formatDate(new Date(2026, 7, 17), 'yy', en, 543)).toBe('69')
        expect(ymd(parseDate('17/08/2569', 'dd/mm/yyyy', en, 543))).toEqual([2026, 8, 17])
        expect(ymd(parseDate('17/08/69', 'dd/mm/yy', en, 543))).toEqual([2026, 8, 17])
        expect(ymd(parseDate('01/01/11', 'dd/mm/yy', en, 543))).toEqual([2068, 1, 1])
        expect(ymd(parseDate('01/01/12', 'dd/mm/yy', en, 543))).toEqual([1969, 1, 1])
    })
})

describe('formats without a day or month', () => {
    it('gives the first of the month, and January', () => {
        expect(ymd(parseDate('August 2026', 'mmmm yyyy', en))).toEqual([2026, 8, 1])
        expect(ymd(parseDate('08/2026', 'mm/yyyy', en))).toEqual([2026, 8, 1])
        expect(ymd(parseDate('2026', 'yyyy', en))).toEqual([2026, 1, 1])
        expect(parseDate('13/2026', 'mm/yyyy', en)).toBeNull()
    })
})
