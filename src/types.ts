import type { DatePicker } from './picker.js'

/** A date given as a `Date` object, or as a string in the `format` configuration */
export type DateInput = string | Date

/** View of the date picker */
export type DatePickerView = 'calendar' | 'months' | 'years'

/**
 * What a click does once a range is complete: `'restart'` starts a new range from the clicked date,
 * `'nearest'` moves the nearest end of the range to it
 */
export type RangeReselect = 'restart' | 'nearest'

/** What the date picker selects: dates, months (the first of the month) or years (January 1) */
export type DatePickerType = 'date' | 'month' | 'year'

/** Texts shown on the date picker */
export interface Dictionary {
    /** OK button text */
    btnOk: string
    /** Cancel button text */
    btnCancel: string
    /** Clear button text */
    btnClear: string
    /** Today button label */
    btnToday: string
    /** Header headline */
    headline: string
    /** Header headline of the month picker (`type: 'month'`) */
    headlineMonth: string
    /** Header headline of the year picker (`type: 'year'`) */
    headlineYear: string
    /** Placeholder for the start of an unfinished range (range mode header) */
    startDate: string
    /** Placeholder for the end of an unfinished range (range mode header) */
    endDate: string
}

/** Locale data: names of the months and days, first day of the week and UI texts */
export interface LocaleData {
    /** Month names */
    months: string[]
    /** Short (3-character) month names */
    shortMonths: string[]
    /** Day names, starting on Sunday */
    days: string[]
    /** Short (3-character) day names, starting on Sunday */
    shortDays: string[]
    /** Shorter (2-character) day names, starting on Sunday */
    shorterDays: string[]
    /** Narrow day names shown above the calendar, starting on Sunday; defaults to `shorterDays` */
    narrowDays?: string[]
    /** First day of the week (1 - 7; Monday - Sunday) */
    firstDay: number
    /** UI texts; missing ones default to English */
    dict?: Partial<Dictionary>
}

/** Data passed to `dateChanged` callbacks in the default (single date) mode */
export interface SingleDateChangedData {
    /** Selected date; `null` when the value was cleared */
    _date: Date | null
    /** Selected date formatted with `outFormat` (or `format`); `null` when the value was cleared */
    date: string | null
}

/** Data passed to `dateChanged` callbacks in range mode */
export interface RangeDateChangedData {
    /** Start date; `null` when the value was cleared */
    _dateFrom: Date | null
    /** Start date formatted with `outFormat` (or `format`); `null` when the value was cleared */
    dateFrom: string | null
    /** End date; `null` when the value was cleared */
    _dateTo: Date | null
    /** End date formatted with `outFormat` (or `format`); `null` when the value was cleared */
    dateTo: string | null
    /** Value displayed on the input */
    value: string
}

/** Data passed to `dateChanged` callbacks in multiple dates mode */
export interface MultipleDateChangedData {
    /** Selected dates, in ascending order */
    _dates: Date[]
    /** Selected dates formatted with `outFormat` (or `format`) */
    dates: string[]
}

/** Data passed to `dateChanged` callbacks and attached to the `datechanged` event; its shape depends on the mode */
export type DateChangedData = SingleDateChangedData | RangeDateChangedData | MultipleDateChangedData

/** Callback functions */
export interface DatePickerEvents {
    /** Called when the value is changed via the date picker or `setValue` */
    dateChanged?: ((this: DatePicker, data: DateChangedData, picker: DatePicker) => void) | null
    /** Returns the value to display on the input for a date range (range mode) */
    onRangeFormat?: ((this: DatePicker, from: Date, to: Date, picker: DatePicker) => string) | null
    /** Called once the date picker is initialized */
    ready?: ((this: DatePicker, picker: DatePicker) => void) | null
    /** Called after the date picker is shown */
    shown?: ((this: DatePicker, picker: DatePicker) => void) | null
    /** Called after the date picker is hidden */
    hidden?: ((this: DatePicker, picker: DatePicker) => void) | null
}

/** Resolved date picker configuration */
export interface DatePickerConfig {
    /**
     * Initial value, used when the input has none: a date (string in `format` or `Date`);
     * in range mode two dates joined with `rangeDelim` or a `[from, to]` pair; in multiple mode a comma-separated string or an array
     */
    value?: DateInput | DateInput[] | null
    /**
     * What the date picker selects: `'date'`, `'month'` or `'year'`. Month and year pickers default `format`
     * to `mmmm yyyy` and `yyyy`, and `selectedFormat` to `mmm yyyy` and `yyyy`
     */
    type: DatePickerType
    /** Format of the input value */
    format: string
    /** Format of the dates in `dateChanged` data and `data-range-*` attributes; defaults to `format` */
    outFormat?: string | null
    /** Format of the date shown in the header */
    selectedFormat: string
    /** Theme of the date picker; the `data-theme` attribute takes precedence */
    theme: string
    /**
     * Uses the dark variant of the theme; `'auto'` follows the system setting (`prefers-color-scheme`).
     * The `data-dark-mode` attribute takes precedence
     */
    darkMode: boolean | 'auto'
    /** Selects the date on click and closes, without the OK button (single date mode) */
    auto: boolean
    /** Shows the date picker as a popover below the input instead of a dialog */
    inline: boolean
    /** Shows the Clear button */
    clearBtn: boolean
    /** Shows the Cancel button */
    cancelBtn: boolean
    /** Shows a button that moves the view to today's date */
    todayBtn: boolean
    /**
     * Shows years in the Buddhist Era (Gregorian year + 543): in the input value, the header and the views.
     * Date strings (values, `minDate`, `maxDate`, `disabledDates`) are read in it too; `Date` objects, `minYear` and `maxYear` stay Gregorian
     */
    buddhistEra: boolean
    /** Closes the date picker when the overlay is clicked */
    overlayClose: boolean
    /** Minimum selectable date (string in `format`, `Date` or `'today'`); the `data-mindate` attribute takes precedence */
    minDate?: DateInput | null
    /** Maximum selectable date (string in `format`, `Date` or `'today'`); the `data-maxdate` attribute takes precedence */
    maxDate?: DateInput | null
    /** Minimum selectable year */
    minYear?: number | null
    /** Maximum selectable year */
    maxYear?: number | null
    /** Number of years before the year in view listed in the years view */
    priorYears: number
    /** Number of years after the year in view listed in the years view */
    laterYears: number
    /** Disabled dates and date ranges (`from-to`), in `format` */
    disabledDates: DateInput[]
    /** Disabled days of the week, by name (i.e. `Monday`, `Mon`, `Mo`) */
    disabledDays: string[]
    /** Selects a date range */
    range: boolean
    /** Delimiter between the dates of a range value */
    rangeDelim: string
    /**
     * What a click does once a range is complete: `'restart'` (default) starts a new range from the clicked date,
     * `'nearest'` moves the nearest end of the range to it (the start if it is before the range, the end if after)
     */
    rangeReselect: RangeReselect
    /** Maximum number of days a range can span, both ends included (i.e. `7`); `null` for no limit */
    maxRange?: number | null
    /** Input that displays the start date (range mode); selector or element */
    fromTarget?: string | HTMLInputElement | null
    /** Input that displays the end date (range mode); selector or element */
    toTarget?: string | HTMLInputElement | null
    /** Selects multiple dates */
    multiple: boolean
    /** Callback functions */
    events: DatePickerEvents
    /** Locale */
    i18n: LocaleData
    /** First day of the week (1 - 7; Monday - Sunday); defaults to the locale's */
    firstDay?: number | null
    /** Element, or selector of the element, the date picker is added to */
    root: string | HTMLElement
}

/** Options accepted by `duDatepicker()` and `duDatepicker.defaults()` */
export type DatePickerOptions = Partial<Omit<DatePickerConfig, 'events' | 'i18n'>> & {
    /** Callback functions */
    events?: DatePickerEvents
    /** Locale: a preset name (i.e. `'ru'`) or locale data */
    i18n?: string | LocaleData
    /** @deprecated Use `selectedFormat` */
    selectFormat?: string
}

/** Methods that can be invoked through `duDatepicker(target, method, ...args)` */
export type DatePickerMethod =
    | 'setValue'
    | 'setMinDate'
    | 'setMaxDate'
    | 'setMinYear'
    | 'setMaxYear'
    | 'setPriorYears'
    | 'setLaterYears'
    | 'setTheme'
    | 'setDarkMode'
    | 'setDisabled'
    | 'setDisabledDays'
    | 'setMaxRange'
    | 'setI18n'
    | 'show'
    | 'hide'
    | 'destroy'

/** Methods that take one argument and can be called at once through `duDatepicker(target, 'set', setters)` */
export type DatePickerSetter = Exclude<DatePickerMethod, 'show' | 'hide' | 'destroy'>

/** Setter names mapped to their argument */
export type DatePickerSetters = { [K in DatePickerSetter]?: Parameters<DatePicker[K]>[0] }

/** Elements the date picker can be attached to */
export type DatePickerTarget = string | HTMLInputElement | ArrayLike<HTMLInputElement>
