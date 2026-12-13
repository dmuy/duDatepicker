import { DATA_KEY, ANIM_DURATION, HIDE_DURATION, WEEKS, ICONS } from './vars.js'
import { createElem, createButton, setAttributes, toggleClass, empty, triggerChange, isElement } from './helpers.js'
import { formatDate, parseDate, splitRange, startOfDay, today, daysInMonth, isSameDay, isValidDate, addDays, addMonths } from './date.js'
import { DICT_DEFAULTS, resolveI18n } from './i18n.js'
import type {
    DateChangedData, DateInput, DatePickerConfig, DatePickerEvents, DatePickerView, Dictionary, LocaleData,
    MultipleDateChangedData, RangeDateChangedData, SingleDateChangedData
} from './types.js'

/** Input element that holds a date picker instance */
export interface PickerHost extends HTMLInputElement {
    [DATA_KEY]?: DatePicker
}

type Timer = ReturnType<typeof setTimeout> | undefined

/** Selectable date limits, from `minDate`/`maxDate` and `minYear`/`maxYear` */
interface Limits {
    min: Date | null
    max: Date | null
}

/** Format of the date limits in `data-mindate`/`data-maxdate`, accepted whatever the `format` configuration is */
const LIMIT_FORMAT = 'mm/dd/yyyy'

/**
 * Returns the date of a date element
 * @param el Date element
 */
function dateOf(el: HTMLElement): Date {
    return new Date(Number(el.dataset.year), Number(el.dataset.month), Number(el.dataset.date))
}

/**
 * Returns the earliest date
 * @param dates Dates
 */
function earliest(dates: Date[]): Date | null {
    return dates.reduce<Date | null>((a, b) => (a === null || b < a ? b : a), null)
}

/**
 * Sorts dates in ascending order and drops duplicates
 * @param dates Dates
 */
function sortDates(dates: Date[]): Date[] {
    return dates
        .slice()
        .sort((a, b) => a.getTime() - b.getTime())
        .filter((d, i, all) => i === 0 || d.getTime() !== all[i - 1].getTime())
}

/**
 * Date picker class
 */
export class DatePicker {
    /** `true` while the date picker is shown */
    visible = false
    /** `true` while the calendar slides to another month */
    animating = false
    /** Current view */
    viewMode: DatePickerView = 'calendar'
    /** Input element the date picker is attached to */
    readonly input: PickerHost
    /** Resolved configuration */
    readonly config: DatePickerConfig
    /** Input displaying the start date (range mode, `fromTarget`) */
    readonly fromEl: HTMLInputElement | null
    /** Input displaying the end date (range mode, `toTarget`) */
    readonly toEl: HTMLInputElement | null
    /** UI texts of the current locale */
    dict: Dictionary
    /** Minimum date constraint: the `data-mindate` attribute or the `minDate` configuration */
    minDate: DateInput | null = null
    /** Maximum date constraint: the `data-maxdate` attribute or the `maxDate` configuration */
    maxDate: DateInput | null = null

    /** Committed date (default mode); `null` when the input is empty */
    date: Date | null = null
    /** Committed start date (range mode) */
    dateFrom: Date | null = null
    /** Committed end date (range mode) */
    dateTo: Date | null = null
    /** Committed dates (multiple mode), in ascending order */
    dates: Date[] = []

    /** Date selected in the UI, committed on OK (default mode) */
    selected: Date
    /** Start date selected in the UI (range mode) */
    rangeFrom: Date | null = null
    /** End date selected in the UI (range mode) */
    rangeTo: Date | null = null
    /** Dates selected in the UI (multiple mode) */
    selectedDates: Date[] = []

    /** Year of the month in view */
    viewYear: number
    /** Month in view (0 - 11) */
    viewMonth: number

    /** Date picker elements */
    readonly datepicker = {
        container: createElem('div', { class: 'dcalendarpicker' }),
        wrapper: createElem('div', { class: 'dudp__wrapper', tabindex: -1, role: 'dialog' }),
        header: {
            wrapper: createElem('section', { class: 'dudp__calendar-header' }),
            headline: createElem('span', { class: 'dudp__headline' }),
            selectedDate: createButton('dcp_sel-date')
        },
        calendarHolder: {
            wrapper: createElem('section', { class: 'dudp__cal-container' }),
            nav: createElem('div', { class: 'dudp__nav' }),
            btnView: createButton('dudp__btn-view'),
            viewLabel: createElem('span', { class: 'dudp__view-label', 'aria-live': 'polite' }),
            btnPrev: createButton('dudp__btn-cal-prev'),
            btnNext: createButton('dudp__btn-cal-next'),
            views: createElem('div', { class: 'dudp__views' }),
            calendarViews: createElem('div', { class: 'dudp__calendar-views' }),
            monthsView: createElem('div', { class: 'dudp__months-view dp__hidden' }),
            yearsView: createElem('div', { class: 'dudp__years-view dp__hidden' }),
            buttons: {
                wrapper: createElem('div', { class: 'dudp__buttons' }),
                btnClear: createButton('dudp__button clear'),
                btnCancel: createButton('dudp__button cancel'),
                btnOk: createButton('dudp__button ok')
            }
        }
    }

    private limits: Limits = { min: null, max: null }
    private disabledRanges: Array<[Date, Date]> = []
    private disabledWeekdays: boolean[] = []
    /** Date that holds the keyboard focus in the calendar (roving tabindex) */
    private focusDate: Date | null = null
    /** Element that opened the date picker; gets the focus back when it closes */
    private opener: HTMLInputElement
    private readonly root: HTMLElement
    private readonly wasReadOnly: boolean[]
    private readonly wasHidden: HTMLElement['hidden']
    private moveTimer: Timer
    private hideTimer: Timer
    private readonly viewTimers: Timer[] = []
    /** System color scheme query, watched while dark mode is `'auto'` */
    private darkQuery: MediaQueryList | null = null
    private readonly onSchemeChange = (e: MediaQueryListEvent): void => {
        toggleClass(this.datepicker.wrapper, 'dudp--dark', e.matches)
    }
    private readonly onInputClick = (e: Event): void => {
        this.open(e.currentTarget as HTMLInputElement)
    }
    private readonly onInputKeydown = (e: KeyboardEvent): void => {
        if (e.key !== 'Enter') return

        e.preventDefault()
        this.open(e.currentTarget as HTMLInputElement)
    }
    /** Inline mode: closes when the user presses outside the date picker and its inputs */
    private readonly onDocumentPointerDown = (e: Event): void => {
        const target = e.target as Node

        if (!this.datepicker.wrapper.contains(target) && !this.inputs().some(el => el.contains(target))) this.close(false)
    }

    /**
     * Creates a date picker object
     * @param el Input element
     * @param config Date picker configurations
     */
    constructor(el: HTMLInputElement, config: DatePickerConfig) {
        if (config.multiple && config.format.indexOf(',') >= 0)
            throw new Error('For multiple dates mode, comma (,) should not be used in the format configuration.')

        this.input = el
        this.config = config
        this.dict = { ...DICT_DEFAULTS, ...config.i18n.dict }
        this.fromEl = config.range ? this.resolveInput(config.fromTarget) : null
        this.toEl = config.range ? this.resolveInput(config.toTarget) : null
        this.opener = el
        this.root = this.resolveRoot(config.root)
        this.wasHidden = el.hidden
        this.wasReadOnly = this.inputs().map(input => input.readOnly)
        this.inputs().forEach(input => { input.readOnly = true })

        if (this.fromEl || this.toEl) el.hidden = true

        this.updateConstraints()

        this.selected = this.defaultDate()
        this.viewYear = this.selected.getFullYear()
        this.viewMonth = this.selected.getMonth()

        this.setup()

        // the input's value takes precedence over the `value` configuration
        const initial = el.value !== '' ? el.value : config.value

        if (initial !== null && initial !== undefined && initial !== '') this.applyValue(initial, false, true)

        this.inputs().forEach(input => {
            input.addEventListener('click', this.onInputClick)
            input.addEventListener('keydown', this.onInputKeydown)
        })

        this.resetSelection()
        this.render()

        this.emit('ready')
    }

    /**
     * Sets the value of the date picker
     * @param value In default mode a date (string in `format` or `Date`); in range mode two dates joined with `rangeDelim`
     * or a `[from, to]` pair; in multiple mode a comma-separated string or an array of dates. An empty string or `null` clears the value
     * @param triggerEvt `false` to set the value without triggering change events
     */
    setValue(value: DateInput | DateInput[] | null, triggerEvt = true): void {
        if (value === undefined) throw new Error('Expecting a value.')

        this.updateConstraints()
        this.applyValue(value, triggerEvt, false)
    }

    /**
     * Returns the date formatted with the given format
     * @param date Date
     * @param format Date format; defaults to the `format` configuration
     */
    formatDate(date: Date, format: string = this.config.format): string {
        return formatDate(date, format, this.config.i18n)
    }

    /**
     * Parses a date string
     * @param value Date string
     * @param format Date format of the string; defaults to the `format` configuration
     * @returns The date, or `null` if the string isn't a valid date in the format
     */
    parseDate(value: string, format: string = this.config.format): Date | null {
        return parseDate(value, format, this.config.i18n)
    }

    /**
     * Formats a date range for display; uses the `onRangeFormat` callback if set
     * @param from Start date
     * @param to End date
     */
    formatRange(from: Date, to: Date): string {
        const onRangeFormat = this.config.events.onRangeFormat

        if (onRangeFormat) return onRangeFormat.call(this, from, to, this)

        return isSameDay(from, to) ? this.formatDate(from) : this.formatDate(from) + this.config.rangeDelim + this.formatDate(to)
    }

    /**
     * Sets the minimum selectable date
     * @param date Minimum date (string in `format`, `Date` or `'today'`), or `null` to remove
     */
    setMinDate(date: DateInput | null): void { this.config.minDate = date; this.refresh() }

    /**
     * Sets the maximum selectable date
     * @param date Maximum date (string in `format`, `Date` or `'today'`), or `null` to remove
     */
    setMaxDate(date: DateInput | null): void { this.config.maxDate = date; this.refresh() }

    /**
     * Sets the minimum selectable year
     * @param year Minimum year, or `null` to remove
     */
    setMinYear(year: number | null): void { this.config.minYear = year; this.refresh() }

    /**
     * Sets the maximum selectable year
     * @param year Maximum year, or `null` to remove
     */
    setMaxYear(year: number | null): void { this.config.maxYear = year; this.refresh() }

    /**
     * Sets the number of years before the year in view listed in the years view
     * @param years Number of years
     */
    setPriorYears(years: number): void { this.config.priorYears = years; this.refresh() }

    /**
     * Sets the number of years after the year in view listed in the years view
     * @param years Number of years
     */
    setLaterYears(years: number): void { this.config.laterYears = years; this.refresh() }

    /**
     * Sets the theme
     * @param theme Theme name
     */
    setTheme(theme: string): void { this.config.theme = theme; this.applyTheme() }

    /**
     * Sets dark mode
     * @param mode `true` for the dark variant of the theme, `false` for the light one, `'auto'` to follow the system setting
     */
    setDarkMode(mode: boolean | 'auto'): void { this.config.darkMode = mode; this.applyTheme() }

    /**
     * Sets the disabled dates
     * @param dates Dates and date ranges (`from-to`), in `format`
     */
    setDisabled(dates: DateInput[]): void { this.config.disabledDates = dates || []; this.refresh() }

    /**
     * Sets the disabled days of the week
     * @param days Day names (i.e. `Monday`, `Mon`, `Mo`)
     */
    setDisabledDays(days: string[]): void { this.config.disabledDays = days || []; this.refresh() }

    /**
     * Sets the locale; the input value is formatted again with it
     * @param i18n Preset name (i.e. `'ru'`) or locale data
     */
    setI18n(i18n: string | LocaleData): void {
        const config = this.config

        config.i18n = resolveI18n(i18n)
        this.dict = { ...DICT_DEFAULTS, ...config.i18n.dict }
        this.updateConstraints()

        // format the committed value again with the new month and day names
        if (config.range) {
            if (this.dateFrom && this.dateTo) this.applyRange([this.dateFrom, this.dateTo])
        } else if (config.multiple) {
            if (this.dates.length) this.applyMultiple(this.dates)
        } else if (this.date) {
            this.applySingle(this.date)
        }

        this.render()
        if (this.viewMode !== 'calendar') this.renderView(this.viewMode)
    }

    /**
     * Shows the date picker
     */
    show(): void {
        this.open(this.input.hidden ? this.fromEl || this.toEl || this.input : this.input)
    }

    /**
     * Hides the date picker
     */
    hide(): void {
        const active = document.activeElement

        // give the focus back to the input only if it was in the date picker
        this.close(!active || active === document.body || this.datepicker.wrapper.contains(active))
    }

    /**
     * Removes the date picker and restores the input element(s)
     */
    destroy(): void {
        clearTimeout(this.moveTimer)
        clearTimeout(this.hideTimer)
        this.viewTimers.forEach(timer => clearTimeout(timer))

        if (this.visible) document.body.removeAttribute('datepicker-display')

        document.removeEventListener('pointerdown', this.onDocumentPointerDown, true)
        this.darkQuery?.removeEventListener('change', this.onSchemeChange)
        this.darkQuery = null

        this.inputs().forEach((input, i) => {
            input.readOnly = this.wasReadOnly[i]
            input.removeEventListener('click', this.onInputClick)
            input.removeEventListener('keydown', this.onInputKeydown)
        })
        this.input.hidden = this.wasHidden
        this.datepicker.container.remove()
        this.visible = false

        delete this.input[DATA_KEY]
    }

    /**
     * Builds the date picker elements
     */
    private setup(): void {
        const picker = this.datepicker, config = this.config,
            { header, calendarHolder: holder } = picker,
            { buttons } = holder,
            single = !config.range && !config.multiple

        if (!config.inline) {
            header.wrapper.append(header.headline, header.selectedDate)
            picker.wrapper.appendChild(header.wrapper)
            picker.wrapper.setAttribute('aria-modal', 'true')

            header.selectedDate.addEventListener('click', () => this.goToSelection())
        }

        // navigation: month and year in view (opens the years view), previous and next month
        const caret = createElem('span', { class: 'dudp__view-caret' })

        caret.innerHTML = ICONS.dropdown
        holder.btnView.append(holder.viewLabel, caret)
        holder.btnPrev.innerHTML = ICONS.prev
        holder.btnNext.innerHTML = ICONS.next
        holder.nav.append(holder.btnView, holder.btnPrev, holder.btnNext)

        holder.views.append(holder.calendarViews, holder.monthsView, holder.yearsView)

        if (config.clearBtn) buttons.wrapper.appendChild(buttons.btnClear)
        if (config.cancelBtn) buttons.wrapper.appendChild(buttons.btnCancel)
        if (!config.auto || !single) buttons.wrapper.appendChild(buttons.btnOk)

        holder.wrapper.append(holder.nav, holder.views)
        if (buttons.wrapper.childElementCount) holder.wrapper.appendChild(buttons.wrapper)

        picker.wrapper.appendChild(holder.wrapper)
        picker.container.appendChild(picker.wrapper)

        if (config.inline) picker.container.setAttribute('inline', 'true')

        this.applyTexts()
        this.applyTheme()
        this.root.appendChild(picker.container)

        // events
        picker.wrapper.addEventListener('keydown', e => this.onKeydown(e))

        if (config.inline) {
            picker.wrapper.addEventListener('focusout', e => {
                const next = e.relatedTarget as Node | null

                // focus moved out of the date picker (i.e. Tab), but not back to its input
                if (next && !picker.wrapper.contains(next) && !this.inputs().some(el => el.contains(next))) this.close(false)
            })
        } else if (config.overlayClose) {
            picker.container.addEventListener('click', e => {
                if (e.target === picker.container) this.hide()
            })
        }

        holder.btnView.addEventListener('click', () => this.switchView(this.viewMode === 'calendar' ? 'years' : 'calendar'))
        holder.btnPrev.addEventListener('click', () => this.move('prev'))
        holder.btnNext.addEventListener('click', () => this.move('next'))

        holder.calendarViews.addEventListener('click', e => {
            const el = (e.target as Element).closest<HTMLButtonElement>('button.dudp__date')

            if (el) this.onDateClick(el)
        })

        if (config.range) {
            holder.calendarViews.addEventListener('mouseover', e => {
                const el = (e.target as Element).closest<HTMLButtonElement>('button.dudp__date')

                if (el) this.previewRange(dateOf(el))
            })
            holder.calendarViews.addEventListener('mouseleave', () => this.previewRange(null))
        }

        holder.monthsView.addEventListener('click', e => {
            const el = (e.target as Element).closest<HTMLButtonElement>('button.dudp__month')

            if (!el || el.disabled) return

            this.viewMonth = Number(el.dataset.month)
            this.focusDate = null
            this.renderCalendars()
            this.switchView('calendar')
        })

        holder.yearsView.addEventListener('click', e => {
            const el = (e.target as Element).closest<HTMLButtonElement>('button.dudp__year')

            if (!el) return

            this.viewYear = Number(el.dataset.year)
            this.clampView()
            this.switchView('months')
        })

        buttons.btnOk.addEventListener('click', () => this.commit())
        buttons.btnCancel.addEventListener('click', () => this.close(true))
        buttons.btnClear.addEventListener('click', () => {
            if (!this.isInputDisabled()) this.setValue('')
            this.close(true)
        })

        this.bindSwipe()
    }

    /**
     * Sets the texts of the current locale on the elements
     */
    private applyTexts(): void {
        const { header, calendarHolder: { buttons } } = this.datepicker

        header.headline.textContent = this.dict.headline
        this.datepicker.wrapper.setAttribute('aria-label', this.dict.headline)
        buttons.btnOk.textContent = this.dict.btnOk
        buttons.btnCancel.textContent = this.dict.btnCancel
        buttons.btnClear.textContent = this.dict.btnClear
    }

    /**
     * Applies the theme and dark mode; with `'auto'`, follows the system color scheme as it changes.
     * `data-theme` and `data-dark-mode` take precedence over the configuration
     */
    private applyTheme(): void {
        const wrapper = this.datepicker.wrapper,
            attr = this.input.dataset.darkMode,
            // `data-dark-mode` and `data-dark-mode="true"` turn it on, `"false"` off, `"auto"` follows the system
            mode = attr === undefined ? this.config.darkMode : attr === 'auto' ? 'auto' : attr !== 'false'

        wrapper.dataset.theme = this.input.dataset.theme || this.config.theme

        if (mode !== 'auto') {
            this.darkQuery?.removeEventListener('change', this.onSchemeChange)
            this.darkQuery = null

            return toggleClass(wrapper, 'dudp--dark', mode)
        }

        // without matchMedia (old or non-browser environments) stay light
        if (!this.darkQuery && typeof window.matchMedia === 'function') {
            this.darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
            this.darkQuery.addEventListener('change', this.onSchemeChange)
        }

        toggleClass(wrapper, 'dudp--dark', !!this.darkQuery?.matches)
    }

    /**
     * Opens the date picker
     * @param opener Input that opens it, used to position an inline date picker and to give the focus back
     */
    private open(opener: HTMLInputElement): void {
        if (this.visible || this.isInputDisabled()) return

        const picker = this.datepicker

        clearTimeout(this.hideTimer)
        this.opener = opener
        this.updateConstraints()
        this.applyTheme()
        this.resetSelection()
        this.switchView('calendar', false)
        this.render()

        document.body.setAttribute('datepicker-display', 'on')
        picker.container.classList.remove('dp__closing')
        picker.container.classList.add('dp__open')

        if (this.config.inline) {
            this.position()
            document.addEventListener('pointerdown', this.onDocumentPointerDown, true)
        }

        this.visible = true
        this.focusActiveDate()

        this.emit('shown')
    }

    /**
     * Closes the date picker
     * @param restoreFocus `true` to give the focus back to the input that opened it
     */
    private close(restoreFocus: boolean): void {
        if (!this.visible) return

        const container = this.datepicker.container

        this.visible = false
        container.classList.add('dp__closing')
        document.removeEventListener('pointerdown', this.onDocumentPointerDown, true)
        document.body.removeAttribute('datepicker-display')

        if (restoreFocus) this.opener.focus()

        clearTimeout(this.hideTimer)
        this.hideTimer = setTimeout(() => {
            this.switchView('calendar', false)
            container.classList.remove('dp__closing', 'dp__open')

            this.emit('hidden')
        }, HIDE_DURATION)
    }

    /**
     * Positions an inline date picker below the input, or above it if it doesn't fit below
     */
    private position(): void {
        const container = this.datepicker.container, wrapper = this.datepicker.wrapper,
            rect = this.opener.getBoundingClientRect(),
            height = wrapper.offsetHeight, width = wrapper.offsetWidth,
            viewHeight = window.innerHeight, viewWidth = document.documentElement.clientWidth || window.innerWidth,
            below = rect.bottom + height <= viewHeight || rect.top < height,
            style: Record<string, string> = {}

        if (below) style.top = `${rect.bottom}px`
        else style.bottom = `${viewHeight - rect.top}px`

        if (rect.left + width <= viewWidth) style.left = `${Math.max(rect.left, 0)}px`
        else style.right = `${Math.max(viewWidth - rect.right, 0)}px`

        container.removeAttribute('style')
        Object.keys(style).forEach(key => container.style.setProperty(key, style[key]))
    }

    /**
     * Commits the date(s) selected in the UI (OK button, or a date click in `auto` mode)
     */
    private commit(): void {
        // the input may have been disabled while the picker was open
        if (this.isInputDisabled()) return this.close(true)

        if (this.config.range) {
            if (!this.rangeFrom || !this.rangeTo || this.rangeHasDisabled(this.rangeFrom, this.rangeTo)) return

            this.setValue([this.rangeFrom, this.rangeTo])
        } else if (this.config.multiple) {
            this.setValue(this.selectedDates)
        } else {
            if (this.isDisabled(this.selected)) return

            this.setValue(this.selected)
        }

        this.close(true)
    }

    /**
     * Parses a value and applies it to the input
     * @param value Value
     * @param triggerEvt `true` to trigger change events
     * @param lenient `true` to ignore a value that can't be parsed (initial value) instead of throwing
     */
    private applyValue(value: DateInput | DateInput[] | null, triggerEvt: boolean, lenient: boolean): void {
        const config = this.config
        let data: DateChangedData

        if (config.range) {
            const range = this.parseRangeValue(value)

            if (range === undefined) {
                if (lenient) return
                throw new Error(`Invalid date range value: ${String(value)}`)
            }

            data = this.applyRange(range)
        } else if (config.multiple) {
            const dates = this.parseMultipleValue(value)

            if (dates === undefined) {
                if (lenient) return
                throw new Error(`Invalid date value: ${String(value)}`)
            }

            data = this.applyMultiple(dates)
        } else {
            const date = this.parseSingleValue(value)

            if (date === undefined) {
                if (lenient) return
                throw new Error(`Invalid date value: ${String(value)}`)
            }

            data = this.applySingle(date)
        }

        if (triggerEvt) {
            triggerChange(this.input, data)
            config.events.dateChanged?.call(this, data, this)
        }
    }

    /**
     * Sets the committed date and the input value (default mode)
     * @param date Date, or `null` to clear
     */
    private applySingle(date: Date | null): SingleDateChangedData {
        if (date) this.assertSelectable([date])

        const formatted = date ? this.formatDate(date) : ''

        this.date = date
        this.input.value = formatted
        this.input.setAttribute('value', formatted)

        return { _date: date, date: date ? this.formatDate(date, this.outFormat()) : null }
    }

    /**
     * Sets the committed range and the value of the input(s) (range mode)
     * @param range Start and end dates, or `null` to clear
     */
    private applyRange(range: [Date, Date] | null): RangeDateChangedData {
        if (range) this.assertSelectable(range)

        const [from, to] = range || [null, null],
            outFormat = this.outFormat(),
            display = from && to ? this.formatRange(from, to) : '',
            outFrom = from ? this.formatDate(from, outFormat) : '',
            outTo = to ? this.formatDate(to, outFormat) : ''

        this.dateFrom = from
        this.dateTo = to
        this.input.value = display
        setAttributes(this.input, { value: display, 'data-range-from': outFrom, 'data-range-to': outTo })

        const target = (el: HTMLInputElement | null, date: Date | null, out: string) => {
            if (!el) return

            const formatted = date ? this.formatDate(date) : ''

            el.value = formatted
            setAttributes(el, { value: formatted, 'data-value': out })
        }

        target(this.fromEl, from, outFrom)
        target(this.toEl, to, outTo)

        return { _dateFrom: from, dateFrom: from ? outFrom : null, _dateTo: to, dateTo: to ? outTo : null, value: display }
    }

    /**
     * Sets the committed dates and the input value (multiple mode)
     * @param dates Dates; empty to clear
     */
    private applyMultiple(dates: Date[]): MultipleDateChangedData {
        const sorted = sortDates(dates), outFormat = this.outFormat()

        this.assertSelectable(sorted)

        const value = sorted.map(d => this.formatDate(d)).join(',')

        this.dates = sorted
        this.input.value = value
        this.input.setAttribute('value', value)

        return { _dates: sorted.slice(), dates: sorted.map(d => this.formatDate(d, outFormat)) }
    }

    /**
     * Parses a default mode value
     * @returns The date, `null` for an empty value, or `undefined` if invalid
     */
    private parseSingleValue(value: unknown): Date | null | undefined {
        if (value === null || value === '') return null

        return this.toDate(value) || undefined
    }

    /**
     * Parses a range mode value; a single date is taken as a one-day range
     * @returns The start and end dates, `null` for an empty value, or `undefined` if invalid
     */
    private parseRangeValue(value: unknown): [Date, Date] | null | undefined {
        if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) return null

        let range: [Date, Date] | null = null

        if (Array.isArray(value)) {
            const from = this.toDate(value[0]), to = this.toDate(value.length > 1 ? value[1] : value[0])

            if (from && to) range = [from, to]
        } else if (typeof value === 'string') {
            range = splitRange(value, this.config.rangeDelim, v => this.toDate(v))

            const date = range ? null : this.toDate(value)

            if (date) range = [date, date]
        } else {
            const date = this.toDate(value)

            if (date) range = [date, date]
        }

        if (!range) return undefined

        return range[0] > range[1] ? [range[1], range[0]] : range
    }

    /**
     * Parses a multiple mode value
     * @returns The dates (empty for an empty value), or `undefined` if invalid
     */
    private parseMultipleValue(value: unknown): Date[] | undefined {
        if (value === null || value === '') return []

        const items = Array.isArray(value) ? value
            : typeof value === 'string' ? value.split(',').map(v => v.trim()).filter(v => v !== '')
                : [value]

        const dates = items.map(v => this.toDate(v))

        return dates.every(isValidDate) ? dates as Date[] : undefined
    }

    /**
     * Converts a `Date` or a string in `format` to a date at midnight
     * @returns The date, or `null` if invalid
     */
    private toDate(value: unknown): Date | null {
        if (isValidDate(value)) return startOfDay(value)
        if (typeof value === 'string') return this.parseDate(value.trim())

        return null
    }

    /**
     * Converts a date limit to a date: `'today'`, a `Date`, a string in `format` or, as in v2, in `mm/dd/yyyy`
     * or any format `Date` can parse
     */
    private toLimit(value: DateInput | null | undefined): Date | null {
        if (value === null || value === undefined || value === '') return null
        if (value === 'today') return today()

        const date = this.toDate(value)

        if (date || typeof value !== 'string') return date

        const fallback = parseDate(value, LIMIT_FORMAT, this.config.i18n) || new Date(value)

        return isValidDate(fallback) ? startOfDay(fallback) : null
    }

    /**
     * Throws if any of the dates is beyond the selectable dates
     * @param dates Dates
     */
    private assertSelectable(dates: Date[]): void {
        const invalid = dates.find(d => this.isBeyondLimits(d))

        if (invalid) {
            throw new Error(`"${this.formatDate(invalid)}" is beyond the selectable date(s). Kindly check minDate, maxDate, minYear or maxYear configurations.`)
        }
    }

    /**
     * Resolves the date limits, disabled dates and disabled days from the configuration and the input's data attributes
     */
    private updateConstraints(): void {
        const config = this.config, locale = config.i18n

        this.minDate = this.input.dataset.mindate || config.minDate || null
        this.maxDate = this.input.dataset.maxdate || config.maxDate || null

        let min = this.toLimit(this.minDate), max = this.toLimit(this.maxDate)

        if (typeof config.minYear === 'number') {
            const first = new Date(config.minYear, 0, 1)

            if (!min || first > min) min = first
        }

        if (typeof config.maxYear === 'number') {
            const last = new Date(config.maxYear, 11, 31)

            if (!max || last < max) max = last
        }

        this.limits = { min, max }

        this.disabledRanges = []
        ;(config.disabledDates || []).forEach(item => {
            const date = this.toDate(item)

            // a range `from-to`; also accepts the `rangeDelim` delimiter
            const range: [Date, Date] | null = date ? [date, date]
                : typeof item !== 'string' ? null
                    : splitRange(item, '-', v => this.toDate(v)) || splitRange(item, config.rangeDelim, v => this.toDate(v))

            if (range) this.disabledRanges.push(range[0] <= range[1] ? range : [range[1], range[0]])
        })

        const disabledDays = (config.disabledDays || []).map(d => d.toLowerCase())

        this.disabledWeekdays = locale.days.map((_, i) => [locale.days[i], locale.shortDays[i], locale.shorterDays[i]]
            .some(name => name !== undefined && disabledDays.indexOf(name.toLowerCase()) >= 0))
    }

    /**
     * Applies constraint changes made by a setter, re-rendering if shown
     */
    private refresh(): void {
        this.updateConstraints()

        if (this.visible) {
            this.clampView()
            this.render()
            if (this.viewMode !== 'calendar') this.renderView(this.viewMode)
        }
    }

    /**
     * `true` if the date is outside the selectable dates (`minDate`, `maxDate`, `minYear`, `maxYear`)
     * @param date Date
     */
    private isBeyondLimits(date: Date): boolean {
        const { min, max } = this.limits

        return (min !== null && date < min) || (max !== null && date > max)
    }

    /**
     * `true` if the date can't be selected
     * @param date Date
     */
    private isDisabled(date: Date): boolean {
        return this.isBeyondLimits(date)
            || !!this.disabledWeekdays[date.getDay()]
            || this.disabledRanges.some(([from, to]) => date >= from && date <= to)
    }

    /**
     * `true` if a date between the given dates (inclusive) is disabled
     */
    private rangeHasDisabled(from: Date, to: Date): boolean {
        for (let date = from; date <= to; date = addDays(date, 1)) {
            if (this.isDisabled(date)) return true
        }

        return false
    }

    /**
     * Returns today's date, moved within the selectable dates if needed
     */
    private defaultDate(): Date {
        const date = today(), { min, max } = this.limits

        if (min && date < min) return min
        if (max && date > max) return max

        return date
    }

    /**
     * Returns the date the calendar opens on and the header jumps to: the (first) selected date, or the default date
     */
    private anchorDate(): Date {
        if (this.config.range) return this.rangeFrom || this.defaultDate()
        if (this.config.multiple) return earliest(this.selectedDates) || this.defaultDate()

        return this.selected
    }

    /**
     * Resets the UI selection to the committed value, and the view to its month
     */
    private resetSelection(): void {
        if (this.config.range) {
            this.rangeFrom = this.dateFrom
            this.rangeTo = this.dateTo
        } else if (this.config.multiple) {
            this.selectedDates = this.dates.slice()
        } else {
            this.selected = this.date || this.defaultDate()
        }

        const anchor = this.anchorDate()

        this.viewYear = anchor.getFullYear()
        this.viewMonth = anchor.getMonth()
        this.focusDate = anchor
    }

    /**
     * Shows the month of the selected date (header click)
     */
    private goToSelection(): void {
        const anchor = this.anchorDate()

        this.focusDate = anchor

        if (this.viewMode === 'calendar' && anchor.getFullYear() === this.viewYear && anchor.getMonth() === this.viewMonth) return

        this.viewYear = anchor.getFullYear()
        this.viewMonth = anchor.getMonth()
        this.renderCalendars()
        this.switchView('calendar')
    }

    /**
     * Moves the month in view within the selectable dates
     */
    private clampView(): void {
        const { min, max } = this.limits,
            first = new Date(this.viewYear, this.viewMonth, 1),
            last = new Date(this.viewYear, this.viewMonth + 1, 0),
            target = min && last < min ? min : max && first > max ? max : null

        if (target) {
            this.viewYear = target.getFullYear()
            this.viewMonth = target.getMonth()
        }
    }

    /**
     * Renders the header, navigation and calendars
     */
    private render(): void {
        this.applyTexts()
        this.updateHeader()
        this.renderCalendars()
    }

    /**
     * Renders the calendars of the previous, current and next months
     */
    private renderCalendars(): void {
        const views = this.datepicker.calendarHolder.calendarViews

        clearTimeout(this.moveTimer)
        this.animating = false

        empty(views)
        ;[-1, 0, 1].forEach(offset => {
            const month = new Date(this.viewYear, this.viewMonth + offset, 1)

            views.appendChild(this.buildCalendar(month.getFullYear(), month.getMonth()))
        })

        this.updateNav()
        this.refreshDates()
    }

    /**
     * Builds the calendar of a month; days of the adjacent months are left blank
     * @param year Year
     * @param month Month (0 - 11)
     */
    private buildCalendar(year: number, month: number): HTMLDivElement {
        const locale = this.config.i18n,
            names = locale.narrowDays || locale.shorterDays,
            firstDay = this.firstDayIndex(),
            calendar = createElem('div', { class: 'dudp__calendar', 'data-year': year, 'data-month': month }),
            weekdays = createElem('div', { class: 'dudp__weekdays', 'aria-hidden': 'true' }),
            datesHolder = createElem('div', { class: 'dudp__dates-holder' }),
            offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7,
            count = daysInMonth(year, month)

        for (let i = 0; i < 7; i++) {
            const day = (firstDay + i) % 7

            weekdays.appendChild(createElem('span', { title: locale.days[day] }, names[day]))
        }

        for (let week = 0; week < WEEKS; week++) {
            const weekEl = createElem('div', { class: 'dudp__cal-week' })

            for (let i = 0; i < 7; i++) {
                const day = week * 7 + i - offset + 1

                if (day < 1 || day > count) {
                    weekEl.appendChild(createElem('span', { class: `dudp__date ${day < 1 ? 'dudp__pm' : 'dudp__nm'}`, 'aria-hidden': 'true' }))
                    continue
                }

                const date = new Date(year, month, day),
                    el = createButton('dudp__date', String(day))

                setAttributes(el, {
                    'data-date': day,
                    'data-month': month,
                    'data-year': year,
                    'aria-label': this.formatDate(date, 'DD, mmmm d, yyyy'),
                    tabindex: -1
                })

                weekEl.appendChild(el)
            }

            datesHolder.appendChild(weekEl)
        }

        calendar.append(weekdays, datesHolder)

        return calendar
    }

    /**
     * Updates the state classes of the dates and which one is reachable with Tab
     */
    private refreshDates(): void {
        const config = this.config, now = today(),
            { rangeFrom: from, rangeTo: to } = this,
            // the band between the ends shows once both are set, on different days
            band = config.range && !!from && !!to && !isSameDay(from, to),
            views = this.datepicker.calendarHolder.calendarViews

        views.querySelectorAll<HTMLButtonElement>('button.dudp__date').forEach(el => {
            const date = dateOf(el),
                disabled = this.isDisabled(date),
                selected = config.range ? false
                    : config.multiple ? this.selectedDates.some(d => isSameDay(d, date))
                        : isSameDay(this.selected, date),
                isFrom = config.range && isSameDay(from, date),
                isTo = config.range && isSameDay(to, date),
                isToday = isSameDay(now, date)

            toggleClass(el, 'disabled', disabled)
            toggleClass(el, 'current', isToday)
            toggleClass(el, 'selected', selected)
            toggleClass(el, 'range-from', isFrom)
            toggleClass(el, 'range-to', isTo)
            toggleClass(el, 'range-has-end', isFrom && band)
            toggleClass(el, 'range-has-start', isTo && band)
            toggleClass(el, 'in-range', !!(config.range && from && to && date > from && date < to))
            el.classList.remove('range-from-preview', 'range-to-preview', 'in-range-preview')

            setAttributes(el, {
                'aria-disabled': disabled ? 'true' : null,
                'aria-pressed': selected || isFrom || isTo ? 'true' : 'false',
                'aria-current': isToday ? 'date' : null
            })
        })

        // only the month in view is reachable; the adjacent ones are off-screen
        Array.from(views.children).forEach((calendar, i) => {
            setAttributes(calendar, { 'aria-hidden': i === 1 ? null : 'true', inert: i === 1 ? null : '' })
        })

        const active = this.activeDateButton()

        views.querySelectorAll<HTMLButtonElement>('button.dudp__date').forEach(el => { el.tabIndex = el === active ? 0 : -1 })
    }

    /**
     * Returns the date button that takes the keyboard focus in the month in view:
     * the focused date, the selected date, today or the first of the month
     */
    private activeDateButton(): HTMLButtonElement | null {
        const calendar = this.datepicker.calendarHolder.calendarViews.children[1]

        if (!calendar) return null

        const buttons = Array.from(calendar.querySelectorAll<HTMLButtonElement>('button.dudp__date')),
            find = (date: Date | null) => date ? buttons.find(el => isSameDay(dateOf(el), date)) : undefined

        return find(this.focusDate) || find(this.anchorDate()) || find(today()) || buttons[0] || null
    }

    /**
     * Focuses the date that takes the keyboard focus
     */
    private focusActiveDate(): void {
        const el = this.viewMode === 'calendar' ? this.activeDateButton() : null

        if (el) el.focus({ preventScroll: true })
        else this.datepicker.wrapper.focus({ preventScroll: true })
    }

    /**
     * Updates the header with the selection
     */
    private updateHeader(): void {
        const config = this.config, el = this.datepicker.header.selectedDate,
            format = (date: Date) => this.formatDate(date, config.selectedFormat)

        let text: string

        if (config.range) {
            text = `${this.rangeFrom ? format(this.rangeFrom) : this.dict.startDate} – ${this.rangeTo ? format(this.rangeTo) : this.dict.endDate}`
        } else if (config.multiple) {
            const dates = sortDates(this.selectedDates)

            text = dates.length ? format(dates[0]) + (dates.length > 1 ? ` +${dates.length - 1}` : '') : format(this.defaultDate())
        } else {
            text = format(this.selected)
        }

        el.textContent = text
        toggleClass(el, 'dcp_sel-date--range', config.range)
    }

    /**
     * Updates the month and year in view, and disables the previous/next buttons at the date limits
     */
    private updateNav(): void {
        const { btnPrev, btnNext, viewLabel } = this.datepicker.calendarHolder,
            locale = this.config.i18n,
            label = (offset: number) => {
                const month = new Date(this.viewYear, this.viewMonth + offset, 1)

                return `${locale.months[month.getMonth()]} ${month.getFullYear()}`
            }

        viewLabel.textContent = label(0)
        btnPrev.disabled = !this.canMove('prev')
        btnNext.disabled = !this.canMove('next')
        btnPrev.setAttribute('aria-label', label(-1))
        btnNext.setAttribute('aria-label', label(1))
    }

    /**
     * `true` if the previous/next month has selectable dates
     * @param direction Direction
     */
    private canMove(direction: 'prev' | 'next'): boolean {
        const { min, max } = this.limits

        if (direction === 'next') return !max || new Date(this.viewYear, this.viewMonth + 1, 1) <= max

        return !min || new Date(this.viewYear, this.viewMonth, 0) >= min
    }

    /**
     * Slides the calendar to the previous or next month
     * @param direction Direction
     * @param focus `true` to focus the active date once the calendar has moved
     * @returns `false` if the calendar can't move
     */
    private move(direction: 'prev' | 'next', focus = false): boolean {
        if (this.animating || this.viewMode !== 'calendar' || !this.canMove(direction)) return false

        const isNext = direction === 'next',
            views = this.datepicker.calendarHolder.calendarViews,
            animateClass = `dp__animate-${isNext ? 'left' : 'right'}`,
            target = new Date(this.viewYear, this.viewMonth + (isNext ? 1 : -1), 1),
            // the month after the new one (or before it) slides in next time
            adjacent = new Date(target.getFullYear(), target.getMonth() + (isNext ? 1 : -1), 1),
            calendar = this.buildCalendar(adjacent.getFullYear(), adjacent.getMonth())

        this.viewYear = target.getFullYear()
        this.viewMonth = target.getMonth()
        this.animating = true
        this.updateNav()

        Array.from(views.children).forEach(el => el.classList.add(animateClass))

        clearTimeout(this.moveTimer)
        this.moveTimer = setTimeout(() => {
            if (isNext) views.appendChild(calendar)
            else views.insertBefore(calendar, views.firstChild)

            views.removeChild((isNext ? views.firstElementChild : views.lastElementChild) as Element)
            Array.from(views.children).forEach(el => el.classList.remove(animateClass))

            this.animating = false
            this.refreshDates()

            if (focus) this.focusActiveDate()
        }, ANIM_DURATION)

        return true
    }

    /**
     * Switches the view
     * @param view View name
     * @param animate `false` to switch without animation
     */
    private switchView(view: DatePickerView, animate = true): void {
        const holder = this.datepicker.calendarHolder,
            { calendarViews: calViews, monthsView, yearsView, btnPrev, btnNext, btnView, nav } = holder,
            oldView = this.viewMode,
            hc = 'dp__hidden'

        this.viewTimers.forEach(timer => clearTimeout(timer))
        this.viewTimers.length = 0

        const later = (fn: () => void, ms: number) => {
            if (animate) this.viewTimers.push(setTimeout(fn, ms))
            else fn()
        }

        this.viewMode = view
        toggleClass(nav, 'dudp__nav--expanded', view !== 'calendar')
        btnView.setAttribute('aria-expanded', String(view !== 'calendar'))
        toggleClass(btnPrev, hc, view !== 'calendar')
        toggleClass(btnNext, hc, view !== 'calendar')

        if (view === 'calendar') {
            const current = calViews.children[1]

            this.updateNav()
            calViews.classList.add('dp__animate-out')
            calViews.classList.remove(hc)
            if (animate && current && oldView !== 'calendar') current.classList.add('dp__zooming', 'dp__animate-zoom')

            later(() => {
                calViews.classList.remove('dp__animate-out')
                current?.classList.remove('dp__animate-zoom')
            }, 10)

            monthsView.classList.add('dp__animate-out')
            yearsView.classList.add(hc)

            later(() => {
                current?.classList.remove('dp__zooming')
                monthsView.classList.add(hc)
                monthsView.classList.remove('dp__animate-out')
            }, ANIM_DURATION)

            if (animate && oldView !== 'calendar') later(() => this.focusActiveDate(), ANIM_DURATION)
        } else {
            const shown = view === 'months' ? monthsView : yearsView,
                other = view === 'months' ? yearsView : monthsView

            this.renderView(view)
            calViews.classList.add('dp__animate-out')
            shown.classList.add('dp__animate-out')
            shown.classList.remove(hc)
            other.classList.add(hc)

            if (view === 'years') this.scrollToYear()

            later(() => shown.classList.remove('dp__animate-out'), 10)
            later(() => {
                calViews.classList.add(hc)
                calViews.classList.remove('dp__animate-out')
            }, ANIM_DURATION)

            if (animate) {
                const focusTarget = shown.querySelector<HTMLButtonElement>('.selected') || shown.querySelector<HTMLButtonElement>('button:not([disabled])')

                focusTarget?.focus({ preventScroll: true })
            }
        }
    }

    /**
     * Renders the months or years view
     * @param view View name
     */
    private renderView(view: Exclude<DatePickerView, 'calendar'>): void {
        const { monthsView, yearsView, viewLabel } = this.datepicker.calendarHolder,
            locale = this.config.i18n,
            now = today(),
            { min, max } = this.limits

        if (view === 'months') {
            empty(monthsView)

            for (let month = 0; month < 12; month++) {
                const first = new Date(this.viewYear, month, 1), last = new Date(this.viewYear, month + 1, 0),
                    el = createButton('dudp__month', locale.shortMonths[month])

                el.dataset.month = String(month)
                el.setAttribute('aria-label', `${locale.months[month]} ${this.viewYear}`)
                el.disabled = (min !== null && last < min) || (max !== null && first > max)
                toggleClass(el, 'selected', month === this.viewMonth)
                toggleClass(el, 'current', month === now.getMonth() && this.viewYear === now.getFullYear())
                el.setAttribute('aria-pressed', String(month === this.viewMonth))
                monthsView.appendChild(el)
            }

            viewLabel.textContent = String(this.viewYear)
            return
        }

        const config = this.config
        let start = this.viewYear - config.priorYears, end = this.viewYear + config.laterYears

        if (min) start = Math.max(start, min.getFullYear())
        if (max) end = Math.min(end, max.getFullYear())

        empty(yearsView)

        for (let year = start; year <= end; year++) {
            const el = createButton('dudp__year', String(year))

            el.dataset.year = String(year)
            toggleClass(el, 'selected', year === this.viewYear)
            toggleClass(el, 'current', year === now.getFullYear())
            el.setAttribute('aria-pressed', String(year === this.viewYear))
            yearsView.appendChild(el)
        }
    }

    /**
     * Scrolls the years view to the year in view
     */
    private scrollToYear(): void {
        const yearsView = this.datepicker.calendarHolder.yearsView,
            selected = yearsView.querySelector<HTMLElement>('.dudp__year.selected')

        if (selected) yearsView.scrollTop = selected.offsetTop - (yearsView.clientHeight - selected.offsetHeight) / 2
    }

    /**
     * Handles a click on a date
     * @param el Date element
     */
    private onDateClick(el: HTMLButtonElement): void {
        const date = dateOf(el), config = this.config

        this.focusDate = date

        if (this.isDisabled(date)) return

        if (config.range) {
            if (this.isRangeStart(date)) this.rangeFrom = date
            else this.rangeTo = date
        } else if (config.multiple) {
            const selected = this.selectedDates.some(d => isSameDay(d, date))

            this.selectedDates = selected ? this.selectedDates.filter(d => !isSameDay(d, date)) : this.selectedDates.concat(date)
        } else {
            this.selected = date

            if (config.auto) return this.commit()
        }

        this.refreshDates()
        this.updateHeader()
    }

    /**
     * `true` if clicking the date sets the start of the range, `false` if it sets the end:
     * the start before the range, the end after it, and the nearer one within it
     * @param date Date
     */
    private isRangeStart(date: Date): boolean {
        const { rangeFrom: from, rangeTo: to } = this

        if (!from || date < from) return true
        if (!to || date > to) return false
        // a click on one end collapses the range to that day
        if (isSameDay(date, to)) return true
        if (isSameDay(date, from)) return false

        return date.getTime() - from.getTime() <= to.getTime() - date.getTime()
    }

    /**
     * Previews the range a click on the date would select
     * @param date Hovered date; `null` to clear the preview
     */
    private previewRange(date: Date | null): void {
        const views = this.datepicker.calendarHolder.calendarViews,
            show = date !== null && this.rangeFrom !== null && !this.isDisabled(date)
                && !isSameDay(date, this.rangeFrom) && !isSameDay(date, this.rangeTo),
            isFrom = show && this.isRangeStart(date as Date),
            from = isFrom ? date : this.rangeFrom,
            to = isFrom ? this.rangeTo : date

        views.querySelectorAll<HTMLButtonElement>('button.dudp__date').forEach(el => {
            const d = dateOf(el), hovered = show && isSameDay(d, date)

            toggleClass(el, 'range-from-preview', hovered && isFrom)
            toggleClass(el, 'range-to-preview', hovered && !isFrom)
            toggleClass(el, 'in-range-preview', show && !!from && !!to && d > from && d < to)
        })
    }

    /**
     * Keyboard handling: Escape closes; in the calendar the arrow keys, Home/End and PageUp/PageDown
     * (with Shift: a year) move the focus between dates
     * @param e Keyboard event
     */
    private onKeydown(e: KeyboardEvent): void {
        if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            return this.close(true)
        }

        if (e.key === 'Tab') return this.trapFocus(e)

        const target = e.target as HTMLElement,
            dateEl = target.closest<HTMLButtonElement>('button.dudp__date')

        if (dateEl && this.viewMode === 'calendar') {
            const date = dateOf(dateEl),
                weekday = (date.getDay() - this.firstDayIndex() + 7) % 7

            let next: Date | null = null

            switch (e.key) {
                case 'ArrowLeft': next = addDays(date, -1); break
                case 'ArrowRight': next = addDays(date, 1); break
                case 'ArrowUp': next = addDays(date, -7); break
                case 'ArrowDown': next = addDays(date, 7); break
                case 'Home': next = addDays(date, -weekday); break
                case 'End': next = addDays(date, 6 - weekday); break
                case 'PageUp': next = addMonths(date, e.shiftKey ? -12 : -1); break
                case 'PageDown': next = addMonths(date, e.shiftKey ? 12 : 1); break
            }

            if (next) {
                e.preventDefault()
                this.moveFocus(next)
            }
        } else if (target === this.datepicker.wrapper && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault()
            this.move(e.key === 'ArrowLeft' ? 'prev' : 'next')
        }
    }

    /**
     * Moves the keyboard focus to a date, sliding the calendar to its month if needed
     * @param date Date to focus
     */
    private moveFocus(date: Date): void {
        if (this.animating) return

        const monthDiff = (date.getFullYear() - this.viewYear) * 12 + date.getMonth() - this.viewMonth,
            previous = this.focusDate

        this.focusDate = date

        if (monthDiff === 0) {
            this.refreshDates()
            this.focusActiveDate()
        } else if (Math.abs(monthDiff) === 1) {
            if (!this.move(monthDiff > 0 ? 'next' : 'prev', true)) this.focusDate = previous
        } else if (!this.isBeyondLimits(date)) {
            this.viewYear = date.getFullYear()
            this.viewMonth = date.getMonth()
            this.renderCalendars()
            this.focusActiveDate()
        } else {
            this.focusDate = previous
        }
    }

    /**
     * Keeps the Tab focus within the date picker dialog
     * @param e Keyboard event
     */
    private trapFocus(e: KeyboardEvent): void {
        if (this.config.inline) return

        const focusable = Array.from(this.datepicker.wrapper.querySelectorAll<HTMLElement>('button'))
            .filter(el => !(el as HTMLButtonElement).disabled && el.tabIndex >= 0 && !el.closest('.dp__hidden, [inert]'))

        if (!focusable.length) return

        const first = focusable[0], last = focusable[focusable.length - 1], active = document.activeElement

        if (e.shiftKey && (active === first || active === this.datepicker.wrapper)) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && active === last) {
            e.preventDefault()
            first.focus()
        }
    }

    /**
     * Slides the calendar with a horizontal swipe
     */
    private bindSwipe(): void {
        const views = this.datepicker.calendarHolder.views
        let startX = 0, startY = 0

        views.addEventListener('touchstart', e => {
            startX = e.touches[0].clientX
            startY = e.touches[0].clientY
        }, { passive: true })

        views.addEventListener('touchend', e => {
            const deltaX = startX - e.changedTouches[0].clientX,
                deltaY = startY - e.changedTouches[0].clientY

            if (Math.abs(deltaX) > 60 && Math.abs(deltaY) <= 50) this.move(deltaX > 0 ? 'next' : 'prev')
        })
    }

    /**
     * Returns the first day of the week (0 - 6; Sunday - Saturday)
     */
    private firstDayIndex(): number {
        const firstDay = this.config.firstDay ?? this.config.i18n.firstDay

        return ((firstDay % 7) + 7) % 7
    }

    /** Returns the format of the dates in change data and `data-*` attributes */
    private outFormat(): string {
        return this.config.outFormat || this.config.format
    }

    /** Returns the input and the range target inputs */
    private inputs(): HTMLInputElement[] {
        return [this.input, this.fromEl, this.toEl].filter((el): el is HTMLInputElement => el !== null)
    }

    /**
     * Resolves a range target input
     * @param target Selector or element
     */
    private resolveInput(target: string | HTMLInputElement | null | undefined): HTMLInputElement | null {
        if (!target) return null
        if (typeof target === 'string') return document.querySelector<HTMLInputElement>(target)

        return isElement(target) ? target : null
    }

    /**
     * Resolves the element the date picker is added to; falls back to `<body>`
     * @param root Selector or element
     */
    private resolveRoot(root: string | HTMLElement): HTMLElement {
        const el = typeof root === 'string' ? document.querySelector<HTMLElement>(root) : root

        return isElement(el) ? el : document.body
    }

    /**
     * `true` if the input is disabled, directly or through a disabled `<fieldset>`
     */
    private isInputDisabled(): boolean {
        return this.input.disabled || this.input.matches(':disabled')
    }

    /**
     * Calls a lifecycle callback
     * @param name Callback name
     */
    private emit(name: 'ready' | 'shown' | 'hidden'): void {
        const callback: DatePickerEvents[typeof name] = this.config.events[name]

        callback?.call(this, this)
    }
}
