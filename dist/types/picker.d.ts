import { DATA_KEY } from './vars.js';
import type { DateInput, DatePickerConfig, DatePickerView, Dictionary, LocaleData } from './types.js';
/** Input element that holds a date picker instance */
export interface PickerHost extends HTMLInputElement {
    [DATA_KEY]?: DatePicker;
}
/**
 * Date picker class
 */
export declare class DatePicker {
    /** `true` while the date picker is shown */
    visible: boolean;
    /** `true` while the calendar slides to another month */
    animating: boolean;
    /** Current view */
    viewMode: DatePickerView;
    /** Input element the date picker is attached to */
    readonly input: PickerHost;
    /** Resolved configuration */
    readonly config: DatePickerConfig;
    /** Input displaying the start date (range mode, `fromTarget`) */
    readonly fromEl: HTMLInputElement | null;
    /** Input displaying the end date (range mode, `toTarget`) */
    readonly toEl: HTMLInputElement | null;
    /** UI texts of the current locale */
    dict: Dictionary;
    /** Minimum date constraint: the `data-mindate` attribute or the `minDate` configuration */
    minDate: DateInput | null;
    /** Maximum date constraint: the `data-maxdate` attribute or the `maxDate` configuration */
    maxDate: DateInput | null;
    /** Committed date (default mode); `null` when the input is empty */
    date: Date | null;
    /** Committed start date (range mode) */
    dateFrom: Date | null;
    /** Committed end date (range mode) */
    dateTo: Date | null;
    /** Committed dates (multiple mode), in ascending order */
    dates: Date[];
    /** Date selected in the UI, committed on OK (default mode) */
    selected: Date;
    /** Start date selected in the UI (range mode) */
    rangeFrom: Date | null;
    /** End date selected in the UI (range mode) */
    rangeTo: Date | null;
    /** Dates selected in the UI (multiple mode) */
    selectedDates: Date[];
    /** Year of the month in view */
    viewYear: number;
    /** Month in view (0 - 11) */
    viewMonth: number;
    /** Date picker elements */
    readonly datepicker: {
        container: HTMLDivElement;
        wrapper: HTMLDivElement;
        header: {
            wrapper: HTMLElement;
            headline: HTMLSpanElement;
            selectedDate: HTMLButtonElement;
        };
        calendarHolder: {
            wrapper: HTMLElement;
            nav: HTMLDivElement;
            btnView: HTMLButtonElement;
            viewLabel: HTMLSpanElement;
            btnToday: HTMLButtonElement;
            btnPrev: HTMLButtonElement;
            btnNext: HTMLButtonElement;
            views: HTMLDivElement;
            calendarViews: HTMLDivElement;
            monthsView: HTMLDivElement;
            yearsView: HTMLDivElement;
            buttons: {
                wrapper: HTMLDivElement;
                btnClear: HTMLButtonElement;
                btnCancel: HTMLButtonElement;
                btnOk: HTMLButtonElement;
            };
        };
    };
    private limits;
    private disabledRanges;
    private disabledWeekdays;
    /** Date that holds the keyboard focus in the calendar (roving tabindex) */
    private focusDate;
    /** Element that opened the date picker; gets the focus back when it closes */
    private opener;
    private readonly root;
    private readonly wasReadOnly;
    private readonly wasHidden;
    private moveTimer;
    private hideTimer;
    private readonly viewTimers;
    /** System color scheme query, watched while dark mode is `'auto'` */
    private darkQuery;
    private readonly onSchemeChange;
    private readonly onInputClick;
    private readonly onInputKeydown;
    /** Inline mode: closes when the user presses outside the date picker and its inputs */
    private readonly onDocumentPointerDown;
    /**
     * Creates a date picker object
     * @param el Input element
     * @param config Date picker configurations
     */
    constructor(el: HTMLInputElement, config: DatePickerConfig);
    /**
     * Sets the value of the date picker
     * @param value In default mode a date (string in `format` or `Date`); in range mode two dates joined with `rangeDelim`
     * or a `[from, to]` pair; in multiple mode a comma-separated string or an array of dates. An empty string or `null` clears the value
     * @param triggerEvt `false` to set the value without triggering change events
     */
    setValue(value: DateInput | DateInput[] | null, triggerEvt?: boolean): void;
    /**
     * Returns the date formatted with the given format
     * @param date Date
     * @param format Date format; defaults to the `format` configuration
     */
    formatDate(date: Date, format?: string): string;
    /**
     * Parses a date string
     * @param value Date string
     * @param format Date format of the string; defaults to the `format` configuration
     * @returns The date, or `null` if the string isn't a valid date in the format
     */
    parseDate(value: string, format?: string): Date | null;
    /**
     * Formats a date range for display; uses the `onRangeFormat` callback if set
     * @param from Start date
     * @param to End date
     */
    formatRange(from: Date, to: Date): string;
    /**
     * Sets the minimum selectable date
     * @param date Minimum date (string in `format`, `Date` or `'today'`), or `null` to remove
     */
    setMinDate(date: DateInput | null): void;
    /**
     * Sets the maximum selectable date
     * @param date Maximum date (string in `format`, `Date` or `'today'`), or `null` to remove
     */
    setMaxDate(date: DateInput | null): void;
    /**
     * Sets the minimum selectable year
     * @param year Minimum year, or `null` to remove
     */
    setMinYear(year: number | null): void;
    /**
     * Sets the maximum selectable year
     * @param year Maximum year, or `null` to remove
     */
    setMaxYear(year: number | null): void;
    /**
     * Sets the number of years before the year in view listed in the years view
     * @param years Number of years
     */
    setPriorYears(years: number): void;
    /**
     * Sets the number of years after the year in view listed in the years view
     * @param years Number of years
     */
    setLaterYears(years: number): void;
    /**
     * Sets the theme
     * @param theme Theme name
     */
    setTheme(theme: string): void;
    /**
     * Sets dark mode
     * @param mode `true` for the dark variant of the theme, `false` for the light one, `'auto'` to follow the system setting
     */
    setDarkMode(mode: boolean | 'auto'): void;
    /**
     * Sets the disabled dates
     * @param dates Dates and date ranges (`from-to`), in `format`
     */
    setDisabled(dates: DateInput[]): void;
    /**
     * Sets the disabled days of the week
     * @param days Day names (i.e. `Monday`, `Mon`, `Mo`)
     */
    setDisabledDays(days: string[]): void;
    /**
     * Sets the maximum number of days a range can span (range mode)
     * @param days Number of days, both ends included, or `null` for no limit
     */
    setMaxRange(days: number | null): void;
    /**
     * Sets the locale; the input value is formatted again with it
     * @param i18n Preset name (i.e. `'ru'`) or locale data
     */
    setI18n(i18n: string | LocaleData): void;
    /**
     * Shows the date picker
     */
    show(): void;
    /**
     * Hides the date picker
     */
    hide(): void;
    /**
     * Removes the date picker and restores the input element(s)
     */
    destroy(): void;
    /**
     * Builds the date picker elements
     */
    private setup;
    /**
     * Sets the texts of the current locale on the elements
     */
    private applyTexts;
    /**
     * Applies the theme and dark mode; with `'auto'`, follows the system color scheme as it changes.
     * `data-theme` and `data-dark-mode` take precedence over the configuration
     */
    private applyTheme;
    /**
     * Opens the date picker
     * @param opener Input that opens it, used to position an inline date picker and to give the focus back
     */
    private open;
    /**
     * Closes the date picker
     * @param restoreFocus `true` to give the focus back to the input that opened it
     */
    private close;
    /**
     * Positions an inline date picker below the input, or above it if it doesn't fit below
     */
    private position;
    /**
     * Commits the date(s) selected in the UI (OK button, or a date click in `auto` mode)
     */
    private commit;
    /**
     * Parses a value and applies it to the input
     * @param value Value
     * @param triggerEvt `true` to trigger change events
     * @param lenient `true` to ignore a value that can't be parsed (initial value) instead of throwing
     */
    private applyValue;
    /**
     * Sets the committed date and the input value (default mode)
     * @param date Date, or `null` to clear
     */
    private applySingle;
    /**
     * Sets the committed range and the value of the input(s) (range mode)
     * @param range Start and end dates, or `null` to clear
     */
    private applyRange;
    /**
     * Sets the committed dates and the input value (multiple mode)
     * @param dates Dates; empty to clear
     */
    private applyMultiple;
    /**
     * Parses a default mode value
     * @returns The date, `null` for an empty value, or `undefined` if invalid
     */
    private parseSingleValue;
    /**
     * Parses a range mode value; a single date is taken as a one-day range
     * @returns The start and end dates, `null` for an empty value, or `undefined` if invalid
     */
    private parseRangeValue;
    /**
     * Parses a multiple mode value
     * @returns The dates (empty for an empty value), or `undefined` if invalid
     */
    private parseMultipleValue;
    /**
     * Converts a `Date` or a string in `format` to a date at midnight
     * @returns The date, or `null` if invalid
     */
    private toDate;
    /**
     * Converts a date limit to a date: `'today'`, a `Date`, a string in `format` or, as in v2, in `mm/dd/yyyy`
     * or any format `Date` can parse
     */
    private toLimit;
    /**
     * Throws if any of the dates is beyond the selectable dates
     * @param dates Dates
     */
    private assertSelectable;
    /**
     * Resolves the date limits, disabled dates and disabled days from the configuration and the input's data attributes
     */
    private updateConstraints;
    /**
     * Applies constraint changes made by a setter, re-rendering if shown
     */
    private refresh;
    /**
     * `true` if the date is outside the selectable dates (`minDate`, `maxDate`, `minYear`, `maxYear`).
     * A month or year picker compares the whole month or year: it is beyond the limits only if none of its days is within them
     * @param date Date
     */
    private isBeyondLimits;
    /**
     * `true` if the date can't be selected. Disabled dates and days only apply to the date picker
     * @param date Date
     */
    private isDisabled;
    /**
     * `true` if the range spans more days than `maxRange`
     * @param from Start date
     * @param to End date
     */
    private exceedsMaxRange;
    /**
     * `true` if the date is too far from the start of the range to be its end (`maxRange`), while the end is being chosen
     * @param date Date
     */
    private isOutOfRange;
    /**
     * `true` if the date can't be clicked: disabled, or too far from the start of the range
     * @param date Date
     */
    private isUnavailable;
    /**
     * `true` if a date between the given dates (inclusive) is disabled
     */
    private rangeHasDisabled;
    /**
     * Returns today's date (its month or year in a month or year picker), moved within the selectable dates if needed
     */
    private defaultDate;
    /**
     * Returns the date a month or year picker stores for a date: the first of its month, or January 1 of its year
     * @param date Date
     */
    private normalize;
    /** Returns the view the date picker opens on: the calendar, or the months or years view of a month or year picker */
    private baseView;
    /** Returns the years added to the displayed year: 543 in the Buddhist Era */
    private yearOffset;
    /**
     * Returns a year as displayed
     * @param year Gregorian year
     */
    private displayYear;
    /**
     * Returns the date the calendar opens on and the header jumps to: the (first) selected date, or the default date
     */
    private anchorDate;
    /**
     * Resets the UI selection to the committed value, and the view to its month
     */
    private resetSelection;
    /**
     * Shows the month of the selected date (header click)
     */
    private goToSelection;
    /**
     * Shows a date in the view the date picker opens on (calendar, months or years), without selecting it;
     * the calendar slides to an adjacent month
     * @param date Date to show
     */
    private navigateTo;
    /**
     * Moves the month in view within the selectable dates
     */
    private clampView;
    /**
     * Renders the header, navigation and calendars (the months or years view of a month or year picker)
     */
    private render;
    /**
     * Renders the calendars of the previous, current and next months
     */
    private renderCalendars;
    /**
     * Builds the calendar of a month; days of the adjacent months are left blank
     * @param year Year
     * @param month Month (0 - 11)
     */
    private buildCalendar;
    /**
     * Updates the state classes of the dates and which one is reachable with Tab
     */
    private refreshDates;
    /**
     * Returns the date button that takes the keyboard focus in the month in view:
     * the focused date, the selected date, today or the first of the month
     */
    private activeDateButton;
    /**
     * Focuses the date that takes the keyboard focus
     */
    private focusActiveDate;
    /**
     * Updates the header with the selection
     */
    private updateHeader;
    /**
     * Updates the month and year in view (the years listed, in a year picker), and disables the previous/next buttons at the date limits.
     * The buttons step through months in the calendar, and through years in the months view
     */
    private updateNav;
    /**
     * `true` if the previous/next month (year, in the months view) has selectable dates
     * @param direction Direction
     */
    private canMove;
    /**
     * Slides the calendar to the previous or next month; in a month picker's months view, moves to the previous or next year
     * @param direction Direction
     * @param focus `true` to focus the active date once the calendar has moved
     * @returns `false` if the calendar can't move
     */
    private move;
    /**
     * Switches the view
     * @param view View name
     * @param animate `false` to switch without animation
     */
    private switchView;
    /**
     * Returns the button of the months or years view that takes the focus: the selected one, or the first enabled one
     * @param view Months or years view
     */
    private viewFocusTarget;
    /**
     * Renders the months or years view
     * @param view View name
     */
    private renderView;
    /**
     * Marks the selected months and years: in a month or year picker the selection, otherwise the month and year in view
     */
    private refreshViewSelection;
    /**
     * `true` if the date is selected in the UI (default and multiple modes)
     * @param date Date
     */
    private isSelected;
    /**
     * Returns the first and last years listed in the years view: `priorYears` before and `laterYears` after the year in view,
     * within the date limits
     */
    private yearSpan;
    /**
     * Scrolls the years view to the year in view
     */
    private scrollToYear;
    /**
     * Handles a click on a date
     * @param el Date element
     */
    private onDateClick;
    /**
     * Selects a date (a month or year in a month or year picker) in the UI
     * @param date Date
     */
    private select;
    /**
     * `true` if clicking the date starts a new range from it: the range is complete and `rangeReselect` is `'restart'`,
     * or moving the nearest end there would make the range longer than `maxRange`
     * @param date Date
     */
    private startsOver;
    /**
     * `true` if clicking the date sets the start of the range, `false` if it sets the end:
     * the start before the range, the end after it, and the nearer one within it
     * @param date Date
     */
    private isRangeStart;
    /**
     * Previews the range a click on the date would select
     * @param date Hovered date; `null` to clear the preview
     */
    private previewRange;
    /**
     * Keyboard handling: Escape closes; in the calendar the arrow keys, Home/End and PageUp/PageDown
     * (with Shift: a year) move the focus between dates
     * @param e Keyboard event
     */
    private onKeydown;
    /**
     * Moves the keyboard focus to a date, sliding the calendar to its month if needed
     * @param date Date to focus
     */
    private moveFocus;
    /**
     * Keeps the Tab focus within the date picker dialog
     * @param e Keyboard event
     */
    private trapFocus;
    /**
     * Moves to the previous or next month with a horizontal swipe (touch and pen): the calendar follows the finger,
     * then slides on if the swipe went far or fast enough, or back if not. In a month picker's months view, a swipe changes the year
     */
    private bindSwipe;
    /**
     * Returns the first day of the week (0 - 6; Sunday - Saturday)
     */
    private firstDayIndex;
    /** Returns the format of the dates in change data and `data-*` attributes */
    private outFormat;
    /** Returns the input and the range target inputs */
    private inputs;
    /**
     * Resolves a range target input
     * @param target Selector or element
     */
    private resolveInput;
    /**
     * Resolves the element the date picker is added to; falls back to `<body>`
     * @param root Selector or element
     */
    private resolveRoot;
    /**
     * `true` if the input is disabled, directly or through a disabled `<fieldset>`
     */
    private isInputDisabled;
    /**
     * Calls a lifecycle callback
     * @param name Callback name
     */
    private emit;
}
