import { DATA_KEY, ANIM_DURATION, HIDE_DURATION, WEEKS, ICONS, BUDDHIST_ERA_OFFSET } from './vars.js'
import { createElem, createButton, setAttributes, toggleClass, empty, triggerChange, isElement } from './helpers.js'
import {
    formatDate, parseDate, splitRange, startOfDay, today, daysInMonth, daysBetween, isSameDay, isValidDate, addDays, addMonths
} from './date.js'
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

/** Distance (px) a pointer moves before a press becomes a swipe */
const SWIPE_SLOP = 10

/** Speed (px/ms) of a short swipe that still moves the month */
const SWIPE_VELOCITY = 0.4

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
            btnToday: createButton('dudp__btn-today'),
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
        if (config.range && config.type !== 'date')
            throw new Error(`Range mode is not available with type "${config.type}".`)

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
        if (config.type !== 'date') this.switchView(this.baseView(), false)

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
        return formatDate(date, format, this.config.i18n, this.yearOffset())
    }

    /**
     * Parses a date string
     * @param value Date string
     * @param format Date format of the string; defaults to the `format` configuration
     * @returns The date, or `null` if the string isn't a valid date in the format
     */
    parseDate(value: string, format: string = this.config.format): Date | null {
        return parseDate(value, format, this.config.i18n, this.yearOffset())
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
     * Sets the maximum number of days a range can span (range mode)
     * @param days Number of days, both ends included, or `null` for no limit
     */
    setMaxRange(days: number | null): void { this.config.maxRange = days; this.refresh() }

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

        // navigation: month and year in view (opens the years view), today, previous and next month
        const caret = createElem('span', { class: 'dudp__view-caret' })

        caret.innerHTML = ICONS.dropdown
        holder.btnView.append(holder.viewLabel, caret)
        holder.btnToday.innerHTML = ICONS.today
        holder.btnPrev.innerHTML = ICONS.prev
        holder.btnNext.innerHTML = ICONS.next
        holder.nav.append(holder.btnView)
        if (config.todayBtn) holder.nav.appendChild(holder.btnToday)
        holder.nav.append(holder.btnPrev, holder.btnNext)

        // a year picker has no other view to open
        holder.btnView.disabled = config.type === 'year'

        holder.views.append(holder.calendarViews, holder.monthsView, holder.yearsView)
        // month and year pickers have no calendar to size the views
        toggleClass(holder.views, 'dudp__views--periods', config.type !== 'date')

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

        holder.btnView.addEventListener('click', () => {
            const base = this.baseView()

            this.switchView(this.viewMode === base ? 'years' : base)
        })
        holder.btnToday.addEventListener('click', () => this.navigateTo(this.defaultDate()))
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

            const month = Number(el.dataset.month)

            if (config.type === 'month') return this.select(new Date(this.viewYear, month, 1))

            this.viewMonth = month
            this.focusDate = null
            this.renderCalendars()
            this.switchView('calendar')
        })

        holder.yearsView.addEventListener('click', e => {
            const el = (e.target as Element).closest<HTMLButtonElement>('button.dudp__year')

            if (!el) return

            const year = Number(el.dataset.year)

            if (config.type === 'year') return this.select(new Date(year, 0, 1))

            this.viewYear = year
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
        const { header, calendarHolder: { buttons, btnToday } } = this.datepicker,
            type = this.config.type,
            headline = type === 'month' ? this.dict.headlineMonth : type === 'year' ? this.dict.headlineYear : this.dict.headline

        header.headline.textContent = headline
        this.datepicker.wrapper.setAttribute('aria-label', headline)
        setAttributes(btnToday, { 'aria-label': this.dict.btnToday, title: this.dict.btnToday })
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
        this.switchView(this.baseView(), false)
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
            this.switchView(this.baseView(), false)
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
            const { rangeFrom: from, rangeTo: to } = this

            if (!from || !to || this.rangeHasDisabled(from, to) || this.exceedsMaxRange(from, to)) return

            this.setValue([from, to])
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
    private applySingle(value: Date | null): SingleDateChangedData {
        const date = value && this.normalize(value)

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
        const sorted = sortDates(dates.map(d => this.normalize(d))), outFormat = this.outFormat()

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

        const fallback = this.parseDate(value, LIMIT_FORMAT) || new Date(value)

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
     * `true` if the date is outside the selectable dates (`minDate`, `maxDate`, `minYear`, `maxYear`).
     * A month or year picker compares the whole month or year: it is beyond the limits only if none of its days is within them
     * @param date Date
     */
    private isBeyondLimits(date: Date): boolean {
        const { min, max } = this.limits,
            type = this.config.type,
            first = type === 'date' ? date : this.normalize(date),
            last = type === 'month' ? new Date(first.getFullYear(), first.getMonth() + 1, 0)
                : type === 'year' ? new Date(first.getFullYear(), 11, 31) : date

        return (min !== null && last < min) || (max !== null && first > max)
    }

    /**
     * `true` if the date can't be selected. Disabled dates and days only apply to the date picker
     * @param date Date
     */
    private isDisabled(date: Date): boolean {
        if (this.config.type !== 'date') return this.isBeyondLimits(date)

        return this.isBeyondLimits(date)
            || !!this.disabledWeekdays[date.getDay()]
            || this.disabledRanges.some(([from, to]) => date >= from && date <= to)
    }

    /**
     * `true` if the range spans more days than `maxRange`
     * @param from Start date
     * @param to End date
     */
    private exceedsMaxRange(from: Date, to: Date): boolean {
        const max = this.config.maxRange

        return typeof max === 'number' && max > 0 && Math.abs(daysBetween(from, to)) >= max
    }

    /**
     * `true` if the date is too far from the start of the range to be its end (`maxRange`), while the end is being chosen
     * @param date Date
     */
    private isOutOfRange(date: Date): boolean {
        return this.config.range && !!this.rangeFrom && !this.rangeTo && this.exceedsMaxRange(this.rangeFrom, date)
    }

    /**
     * `true` if the date can't be clicked: disabled, or too far from the start of the range
     * @param date Date
     */
    private isUnavailable(date: Date): boolean {
        return this.isDisabled(date) || this.isOutOfRange(date)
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
     * Returns today's date (its month or year in a month or year picker), moved within the selectable dates if needed
     */
    private defaultDate(): Date {
        const date = today(), { min, max } = this.limits

        if (min && date < min) return this.normalize(min)
        if (max && date > max) return this.normalize(max)

        return this.normalize(date)
    }

    /**
     * Returns the date a month or year picker stores for a date: the first of its month, or January 1 of its year
     * @param date Date
     */
    private normalize(date: Date): Date {
        switch (this.config.type) {
            case 'month': return new Date(date.getFullYear(), date.getMonth(), 1)
            case 'year': return new Date(date.getFullYear(), 0, 1)
            default: return date
        }
    }

    /** Returns the view the date picker opens on: the calendar, or the months or years view of a month or year picker */
    private baseView(): DatePickerView {
        switch (this.config.type) {
            case 'month': return 'months'
            case 'year': return 'years'
            default: return 'calendar'
        }
    }

    /** Returns the years added to the displayed year: 543 in the Buddhist Era */
    private yearOffset(): number {
        return this.config.buddhistEra ? BUDDHIST_ERA_OFFSET : 0
    }

    /**
     * Returns a year as displayed
     * @param year Gregorian year
     */
    private displayYear(year: number): number {
        return year + this.yearOffset()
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
        this.navigateTo(this.anchorDate())
    }

    /**
     * Shows a date in the view the date picker opens on (calendar, months or years), without selecting it;
     * the calendar slides to an adjacent month
     * @param date Date to show
     */
    private navigateTo(date: Date): void {
        const base = this.baseView(), inView = this.viewMode === base

        this.focusDate = date

        if (base === 'calendar') {
            const monthDiff = (date.getFullYear() - this.viewYear) * 12 + date.getMonth() - this.viewMonth

            if (inView && monthDiff === 0) return this.refreshDates()
            if (inView && Math.abs(monthDiff) === 1 && this.move(monthDiff > 0 ? 'next' : 'prev')) return

            this.viewYear = date.getFullYear()
            this.viewMonth = date.getMonth()
            this.renderCalendars()
            if (!inView) this.switchView('calendar')

            return
        }

        this.viewYear = date.getFullYear()
        this.viewMonth = date.getMonth()

        if (!inView) return this.switchView(base)

        this.renderView(base)
        if (base === 'years') this.scrollToYear()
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
     * Renders the header, navigation and calendars (the months or years view of a month or year picker)
     */
    private render(): void {
        this.applyTexts()
        this.updateHeader()

        if (this.config.type === 'date') this.renderCalendars()
        else this.renderView(this.baseView() as Exclude<DatePickerView, 'calendar'>)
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
                disabled = this.isUnavailable(date),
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
        const { monthsView, yearsView } = this.datepicker.calendarHolder,
            el = this.viewMode === 'calendar' ? this.activeDateButton()
                : this.viewFocusTarget(this.viewMode === 'months' ? monthsView : yearsView)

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
            const { rangeFrom: from, rangeTo: to } = this

            // a one-day range shows that day once
            text = from && to && isSameDay(from, to) ? format(from)
                : `${from ? format(from) : this.dict.startDate} – ${to ? format(to) : this.dict.endDate}`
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
     * Updates the month and year in view (the years listed, in a year picker), and disables the previous/next buttons at the date limits.
     * The buttons step through months in the calendar, and through years in the months view
     */
    private updateNav(): void {
        const { btnPrev, btnNext, viewLabel } = this.datepicker.calendarHolder,
            { i18n: locale, type } = this.config,
            monthLabel = (offset: number) => {
                const month = new Date(this.viewYear, this.viewMonth + offset, 1)

                return `${locale.months[month.getMonth()]} ${this.displayYear(month.getFullYear())}`
            },
            yearLabel = (offset: number) => String(this.displayYear(this.viewYear + offset)),
            stepLabel = this.viewMode === 'calendar' ? monthLabel : yearLabel

        if (type === 'year') {
            const [start, end] = this.yearSpan()

            viewLabel.textContent = `${this.displayYear(start)} – ${this.displayYear(end)}`
        } else {
            viewLabel.textContent = this.viewMode === 'months' || type === 'month' ? yearLabel(0) : monthLabel(0)
        }

        btnPrev.disabled = !this.canMove('prev')
        btnNext.disabled = !this.canMove('next')
        btnPrev.setAttribute('aria-label', stepLabel(-1))
        btnNext.setAttribute('aria-label', stepLabel(1))
    }

    /**
     * `true` if the previous/next month (year, in the months view) has selectable dates
     * @param direction Direction
     */
    private canMove(direction: 'prev' | 'next'): boolean {
        const { min, max } = this.limits, byYear = this.viewMode === 'months'

        if (direction === 'next') return !max || (byYear ? new Date(this.viewYear + 1, 0, 1) : new Date(this.viewYear, this.viewMonth + 1, 1)) <= max

        return !min || (byYear ? new Date(this.viewYear, 0, 0) : new Date(this.viewYear, this.viewMonth, 0)) >= min
    }

    /**
     * Slides the calendar to the previous or next month; in a month picker's months view, moves to the previous or next year
     * @param direction Direction
     * @param focus `true` to focus the active date once the calendar has moved
     * @returns `false` if the calendar can't move
     */
    private move(direction: 'prev' | 'next', focus = false): boolean {
        if (this.viewMode === 'months' && this.config.type === 'month') {
            if (!this.canMove(direction)) return false

            this.viewYear += direction === 'next' ? 1 : -1
            this.renderView('months')

            return true
        }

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
            base = this.baseView(),
            // the previous/next buttons step through months in the calendar, and through years in a month picker's months view
            stepping = view === 'calendar' || (view === 'months' && this.config.type === 'month'),
            hc = 'dp__hidden'

        this.viewTimers.forEach(timer => clearTimeout(timer))
        this.viewTimers.length = 0

        const later = (fn: () => void, ms: number) => {
            if (animate) this.viewTimers.push(setTimeout(fn, ms))
            else fn()
        }

        this.viewMode = view
        toggleClass(nav, 'dudp__nav--expanded', view !== base)
        btnView.setAttribute('aria-expanded', String(view !== base))
        toggleClass(btnPrev, hc, !stepping)
        toggleClass(btnNext, hc, !stepping)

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

            if (animate) this.viewFocusTarget(shown)?.focus({ preventScroll: true })
        }
    }

    /**
     * Returns the button of the months or years view that takes the focus: the selected one, or the first enabled one
     * @param view Months or years view
     */
    private viewFocusTarget(view: HTMLElement): HTMLButtonElement | null {
        return view.querySelector<HTMLButtonElement>('.selected') || view.querySelector<HTMLButtonElement>('button:not([disabled])')
    }

    /**
     * Renders the months or years view
     * @param view View name
     */
    private renderView(view: Exclude<DatePickerView, 'calendar'>): void {
        const { monthsView, yearsView } = this.datepicker.calendarHolder,
            locale = this.config.i18n,
            now = today(),
            { min, max } = this.limits

        if (view === 'months') {
            empty(monthsView)

            for (let month = 0; month < 12; month++) {
                const first = new Date(this.viewYear, month, 1), last = new Date(this.viewYear, month + 1, 0),
                    el = createButton('dudp__month', locale.shortMonths[month])

                el.dataset.month = String(month)
                el.setAttribute('aria-label', `${locale.months[month]} ${this.displayYear(this.viewYear)}`)
                el.disabled = (min !== null && last < min) || (max !== null && first > max)
                toggleClass(el, 'current', month === now.getMonth() && this.viewYear === now.getFullYear())
                monthsView.appendChild(el)
            }
        } else {
            const [start, end] = this.yearSpan()

            empty(yearsView)

            for (let year = start; year <= end; year++) {
                const el = createButton('dudp__year', String(this.displayYear(year)))

                el.dataset.year = String(year)
                toggleClass(el, 'current', year === now.getFullYear())
                yearsView.appendChild(el)
            }
        }

        this.refreshViewSelection()
        this.updateNav()
    }

    /**
     * Marks the selected months and years: in a month or year picker the selection, otherwise the month and year in view
     */
    private refreshViewSelection(): void {
        const { monthsView, yearsView } = this.datepicker.calendarHolder,
            type = this.config.type,
            mark = (el: HTMLButtonElement, selected: boolean) => {
                toggleClass(el, 'selected', selected)
                el.setAttribute('aria-pressed', String(selected))
            }

        monthsView.querySelectorAll<HTMLButtonElement>('button.dudp__month').forEach(el => {
            const month = Number(el.dataset.month)

            mark(el, type === 'month' ? this.isSelected(new Date(this.viewYear, month, 1)) : month === this.viewMonth)
        })

        yearsView.querySelectorAll<HTMLButtonElement>('button.dudp__year').forEach(el => {
            const year = Number(el.dataset.year)

            mark(el, type === 'year' ? this.isSelected(new Date(year, 0, 1)) : year === this.viewYear)
        })
    }

    /**
     * `true` if the date is selected in the UI (default and multiple modes)
     * @param date Date
     */
    private isSelected(date: Date): boolean {
        return this.config.multiple ? this.selectedDates.some(d => isSameDay(d, date)) : isSameDay(this.selected, date)
    }

    /**
     * Returns the first and last years listed in the years view: `priorYears` before and `laterYears` after the year in view,
     * within the date limits
     */
    private yearSpan(): [number, number] {
        const { min, max } = this.limits, config = this.config
        let start = this.viewYear - config.priorYears, end = this.viewYear + config.laterYears

        if (min) start = Math.max(start, min.getFullYear())
        if (max) end = Math.min(end, max.getFullYear())

        return [start, end]
    }

    /**
     * Scrolls the years view to the year in view
     */
    private scrollToYear(): void {
        const yearsView = this.datepicker.calendarHolder.yearsView,
            year = yearsView.querySelector<HTMLElement>(`.dudp__year[data-year="${this.viewYear}"]`)

        if (year) yearsView.scrollTop = year.offsetTop - (yearsView.clientHeight - year.offsetHeight) / 2
    }

    /**
     * Handles a click on a date
     * @param el Date element
     */
    private onDateClick(el: HTMLButtonElement): void {
        const date = dateOf(el)

        this.focusDate = date
        this.select(date)
    }

    /**
     * Selects a date (a month or year in a month or year picker) in the UI
     * @param date Date
     */
    private select(date: Date): void {
        const config = this.config

        if (this.isUnavailable(date)) return

        if (config.range) {
            if (this.startsOver(date)) {
                this.rangeFrom = date
                this.rangeTo = null
            } else if (this.isRangeStart(date)) {
                this.rangeFrom = date
            } else {
                this.rangeTo = date
            }
        } else if (config.multiple) {
            this.selectedDates = this.isSelected(date) ? this.selectedDates.filter(d => !isSameDay(d, date)) : this.selectedDates.concat(date)
        } else {
            this.selected = date

            if (config.auto) return this.commit()
        }

        if (config.type === 'date') this.refreshDates()
        else this.refreshViewSelection()

        this.updateHeader()
    }

    /**
     * `true` if clicking the date starts a new range from it: the range is complete and `rangeReselect` is `'restart'`,
     * or moving the nearest end there would make the range longer than `maxRange`
     * @param date Date
     */
    private startsOver(date: Date): boolean {
        const { rangeFrom, rangeTo } = this

        if (!rangeFrom || !rangeTo) return false
        if (this.config.rangeReselect !== 'nearest') return true

        const isStart = this.isRangeStart(date)

        return this.exceedsMaxRange(isStart ? date : rangeFrom, isStart ? rangeTo : date)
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
            // a click that starts a new range has nothing to preview
            show = date !== null && this.rangeFrom !== null && !this.isUnavailable(date)
                && !isSameDay(date, this.rangeFrom) && !isSameDay(date, this.rangeTo) && !this.startsOver(date),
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
     * Moves to the previous or next month with a horizontal swipe (touch and pen): the calendar follows the finger,
     * then slides on if the swipe went far or fast enough, or back if not. In a month picker's months view, a swipe changes the year
     */
    private bindSwipe(): void {
        const { views, calendarViews } = this.datepicker.calendarHolder,
            calendars = () => Array.from(calendarViews.children) as HTMLElement[],
            drag = (offset: number | null) => calendars().forEach(el => {
                el.style.transform = offset === null ? '' : `translateX(calc(-100% + ${offset}px))`
            })

        let start: { x: number, y: number, id: number, time: number } | null = null,
            offset = 0, dragging = false, suppressClick = false

        views.addEventListener('pointerdown', e => {
            suppressClick = false

            if (e.pointerType === 'mouse' || !e.isPrimary || this.animating) return

            start = { x: e.clientX, y: e.clientY, id: e.pointerId, time: e.timeStamp }
            offset = 0
            dragging = false
        })

        views.addEventListener('pointermove', e => {
            if (!start || e.pointerId !== start.id) return

            const deltaX = e.clientX - start.x, deltaY = e.clientY - start.y

            if (!dragging) {
                if (Math.abs(deltaX) < SWIPE_SLOP && Math.abs(deltaY) < SWIPE_SLOP) return
                // a vertical gesture scrolls (i.e. the years view)
                if (Math.abs(deltaY) >= Math.abs(deltaX)) {
                    start = null
                    return
                }

                dragging = true
                if (views.setPointerCapture) views.setPointerCapture(e.pointerId)
            }

            if (this.viewMode === 'calendar') {
                // resists past the date limits
                offset = this.canMove(deltaX < 0 ? 'next' : 'prev') ? deltaX : deltaX / 4
                drag(offset)
            } else {
                offset = deltaX
            }
        })

        const end = (e: PointerEvent) => {
            if (!start || e.pointerId !== start.id) return

            const elapsed = Math.max(e.timeStamp - start.time, 1),
                wasDragging = dragging

            start = null
            dragging = false

            if (!wasDragging) return

            // the press ended a swipe, not a click on a date
            suppressClick = true

            const distance = Math.abs(offset),
                swiped = e.type === 'pointerup'
                    && (distance > views.clientWidth / 4 || (distance > SWIPE_SLOP * 2 && distance / elapsed > SWIPE_VELOCITY)),
                direction = offset < 0 ? 'next' : 'prev'

            if (this.viewMode !== 'calendar') {
                if (swiped) this.move(direction)
                return
            }

            // without the inline offset the calendars slide from where the finger left them
            drag(null)

            if (swiped && this.move(direction)) return

            const els = calendars()

            els.forEach(el => el.classList.add('dp__snap'))
            this.viewTimers.push(setTimeout(() => els.forEach(el => el.classList.remove('dp__snap')), ANIM_DURATION))
        }

        views.addEventListener('pointerup', end)
        views.addEventListener('pointercancel', end)

        views.addEventListener('click', e => {
            if (!suppressClick) return

            suppressClick = false
            e.preventDefault()
            e.stopPropagation()
        }, true)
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
