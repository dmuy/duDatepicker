import { presets } from './i18n.js'
import type { DatePickerConfig } from './types.js'

/** Property name under which the picker instance is stored on its input element */
export const DATA_KEY = '_duDatepicker'

/** Default date picker input query selector */
export const DEFAULT_CLASS = '.duDatepicker-input'

/** Duration of the month slide and view switch animations (ms) */
export const ANIM_DURATION = 250

/** Duration of the hide animation (ms) */
export const HIDE_DURATION = 200

/** Number of weeks rendered per month, so that the calendar keeps its height */
export const WEEKS = 6

/** Default date picker configurations */
export const DEFAULTS: Readonly<DatePickerConfig> = Object.freeze({
    value: null,
    format: 'mm/dd/yyyy',
    outFormat: null,
    selectedFormat: 'D, mmm d',
    theme: 'blue',
    darkMode: false,
    auto: false,
    inline: false,
    clearBtn: false,
    cancelBtn: true,
    overlayClose: true,
    minDate: null,
    maxDate: null,
    minYear: null,
    maxYear: null,
    priorYears: 50,
    laterYears: 25,
    disabledDates: [],
    disabledDays: [],
    range: false,
    rangeDelim: '-',
    fromTarget: null,
    toTarget: null,
    multiple: false,
    events: {
        dateChanged: null,
        onRangeFormat: null,
        ready: null,
        shown: null,
        hidden: null
    },
    i18n: presets.en,
    firstDay: null,
    root: 'body'
})

/** Icons (Material Symbols) */
export const ICONS = {
    prev: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
    dropdown: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m7 10 5 5 5-5z"/></svg>'
}
