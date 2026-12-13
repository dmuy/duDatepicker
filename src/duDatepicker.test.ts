import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import duDatepicker, { type DateChangedEvent, type RangeDateChangedData, type SingleDateChangedData } from './duDatepicker.js'
import type { PickerHost } from './picker.js'

function input(value = '', attrs: Record<string, string> = {}): PickerHost {
    const el = document.createElement('input')

    el.value = value
    Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]))
    document.body.appendChild(el)

    return el as PickerHost
}

function pickerOf(el: PickerHost) {
    const picker = el._duDatepicker

    if (!picker) throw new Error('picker not initialized')

    return picker
}

/** Date buttons of the month in view */
function dates(el: PickerHost): HTMLButtonElement[] {
    const calendar = pickerOf(el).datepicker.calendarHolder.calendarViews.children[1]

    return Array.from(calendar.querySelectorAll<HTMLButtonElement>('button.dudp__date'))
}

function dateButton(el: PickerHost, day: number): HTMLButtonElement {
    const button = dates(el).find(b => b.dataset.date === String(day))

    if (!button) throw new Error(`no button for day ${day}`)

    return button
}

const ymd = (d: Date | null | undefined) => d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : d

beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 7, 17, 15, 30)) // Monday, August 17, 2026, mid-afternoon
})

afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
    document.body.removeAttribute('datepicker-display')
    duDatepicker.defaults({})
})

describe('duDatepicker()', () => {
    it('initializes on an element and reads its value', () => {
        const el = input('08/05/2026')

        duDatepicker(el)

        const picker = pickerOf(el)

        expect(el.readOnly).toBe(true)
        expect(ymd(picker.date)).toEqual([2026, 8, 5])
        expect(document.querySelectorAll('.dcalendarpicker')).toHaveLength(1)
        expect(picker.datepicker.header.selectedDate.textContent).toBe('Wed, Aug 5')
        expect(picker.datepicker.calendarHolder.viewLabel.textContent).toBe('August 2026')
    })

    it('initializes the default selector when given only options', () => {
        const el = input('', { class: 'duDatepicker-input' })

        duDatepicker({ theme: 'red' })

        expect(pickerOf(el).datepicker.wrapper.dataset.theme).toBe('red')
    })

    it('throws on unknown methods and ignores destroy on uninitialized inputs', () => {
        const el = input()

        expect(() => duDatepicker(el, 'nope' as never)).toThrow(/unknown method "nope"/)
        expect(() => duDatepicker(el, '_move' as never)).toThrow(/unknown method/)

        duDatepicker(el, 'destroy')
        expect(el._duDatepicker).toBeUndefined()
    })

    it('calls several setters with "set"', () => {
        const el = input()

        duDatepicker(el, 'set', { setTheme: 'teal', setDarkMode: true, setValue: '08/20/2026' })

        const picker = pickerOf(el)

        expect(picker.datepicker.wrapper.dataset.theme).toBe('teal')
        expect(picker.datepicker.wrapper.classList.contains('dudp--dark')).toBe(true)
        expect(el.value).toBe('08/20/2026')
        expect(() => duDatepicker(el, 'set', { destroy: true } as never)).toThrow(/can't be called with "set"/)
    })

    it('renders 6 weeks starting on the first day of the week, with adjacent months left blank', () => {
        const sunday = input(), monday = input()

        duDatepicker(sunday)
        duDatepicker(monday, { firstDay: 1 })

        const weekdays = (el: PickerHost) => Array.from(pickerOf(el).datepicker.calendarHolder.calendarViews.children[1]
            .querySelectorAll('.dudp__weekdays span')).map(s => s.textContent).join('')

        expect(weekdays(sunday)).toBe('SMTWTFS')
        expect(weekdays(monday)).toBe('MTWTFSS')

        const calendar = pickerOf(sunday).datepicker.calendarHolder.calendarViews.children[1]

        expect(calendar.querySelectorAll('.dudp__cal-week')).toHaveLength(6)
        // August 1, 2026 is a Saturday: 6 blank days before it
        expect(calendar.querySelectorAll('.dudp__date.dudp__pm')).toHaveLength(6)
        expect(dates(sunday)).toHaveLength(31)
        expect(dates(sunday)[0].textContent).toBe('1')
    })

    it('marks today and the selected date', () => {
        const el = input('08/05/2026')

        duDatepicker(el)

        expect(dateButton(el, 17).classList.contains('current')).toBe(true)
        expect(dateButton(el, 17).getAttribute('aria-current')).toBe('date')
        expect(dateButton(el, 5).classList.contains('selected')).toBe(true)
        expect(dateButton(el, 5).tabIndex).toBe(0)
        expect(dateButton(el, 6).tabIndex).toBe(-1)
    })
})

describe('selection', () => {
    it('commits the selected date on OK and triggers change events', () => {
        const el = input(), dateChanged = vi.fn(), onEvent = vi.fn(), onChange = vi.fn()

        el.addEventListener('datechanged', e => onEvent((e as DateChangedEvent).detail, (e as DateChangedEvent).data))
        el.addEventListener('change', onChange)
        duDatepicker(el, { outFormat: 'yyyy-mm-dd', events: { dateChanged } })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 20).click()

        expect(picker.datepicker.header.selectedDate.textContent).toBe('Thu, Aug 20')
        expect(el.value).toBe('')

        picker.datepicker.calendarHolder.buttons.btnOk.click()

        expect(el.value).toBe('08/20/2026')
        expect(el.getAttribute('value')).toBe('08/20/2026')
        expect(dateChanged).toHaveBeenCalledTimes(1)
        expect((dateChanged.mock.calls[0][0] as SingleDateChangedData).date).toBe('2026-08-20')
        expect(onEvent.mock.calls[0][0]).toEqual(onEvent.mock.calls[0][1])
        expect(onChange).toHaveBeenCalledTimes(1)
        expect(picker.visible).toBe(false)
    })

    it('Cancel discards the selection, auto mode commits on click', () => {
        const el = input('08/05/2026'), auto = input()

        duDatepicker(el)
        duDatepicker(auto, { auto: true })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 20).click()
        picker.datepicker.calendarHolder.buttons.btnCancel.click()
        expect(el.value).toBe('08/05/2026')

        pickerOf(auto).show()
        expect(pickerOf(auto).datepicker.calendarHolder.buttons.btnOk.isConnected).toBe(false)
        dateButton(auto, 3).click()
        expect(auto.value).toBe('08/03/2026')
        expect(pickerOf(auto).visible).toBe(false)
    })

    it('Clear empties the value', () => {
        const el = input('08/05/2026'), dateChanged = vi.fn()

        duDatepicker(el, { clearBtn: true, events: { dateChanged } })
        pickerOf(el).show()
        pickerOf(el).datepicker.calendarHolder.buttons.btnClear.click()

        expect(el.value).toBe('')
        expect(pickerOf(el).date).toBeNull()
        expect(dateChanged).toHaveBeenCalledWith({ _date: null, date: null }, pickerOf(el))
    })

    it('does not select disabled dates', () => {
        const el = input()

        duDatepicker(el, { disabledDays: ['Sun', 'saturday'], disabledDates: ['08/10/2026', '08/12/2026-08/14/2026'] })
        pickerOf(el).show()

        const disabled = dates(el).filter(b => b.classList.contains('disabled')).map(b => Number(b.dataset.date))

        expect(disabled).toEqual([1, 2, 8, 9, 10, 12, 13, 14, 15, 16, 22, 23, 29, 30])

        dateButton(el, 13).click()
        expect(dateButton(el, 13).classList.contains('selected')).toBe(false)
    })

    it('parses disabled date ranges in formats that contain the range delimiter', () => {
        const el = input()

        duDatepicker(el, { format: 'yyyy-mm-dd', disabledDates: ['2026-08-03-2026-08-04', '2026-08-20'] })

        const disabled = dates(el).filter(b => b.classList.contains('disabled')).map(b => Number(b.dataset.date))

        expect(disabled).toEqual([3, 4, 20])
    })
})

describe('min and max dates', () => {
    it("defaults to today with maxDate 'today' (v2 selected an Invalid Date)", () => {
        const el = input('', { 'data-maxdate': 'today' })

        duDatepicker(el)

        const picker = pickerOf(el)

        expect(ymd(picker.selected)).toEqual([2026, 8, 17])
        expect(dateButton(el, 17).classList.contains('disabled')).toBe(false)
        expect(dateButton(el, 18).classList.contains('disabled')).toBe(true)
        expect(picker.datepicker.calendarHolder.btnNext.disabled).toBe(true)
    })

    it('parses limits in the format of the date picker, in mm/dd/yyyy and as Date', () => {
        const formatted = input(), legacy = input('', { 'data-mindate': '08/10/2026' }), date = input()

        duDatepicker(formatted, { format: 'mmm dd, yyyy', minDate: 'Aug 10, 2026' })
        duDatepicker(legacy, { format: 'dd.mm.yyyy' })
        duDatepicker(date, { minDate: new Date(2026, 7, 10, 18) })

        ;[formatted, legacy, date].forEach(el => {
            expect(dateButton(el, 9).classList.contains('disabled')).toBe(true)
            expect(dateButton(el, 10).classList.contains('disabled')).toBe(false)
        })
    })

    it('moves the default date within the limits and stops navigation at the limit months', () => {
        const el = input()

        duDatepicker(el, { format: 'mmm dd, yyyy', minDate: 'Jan 22, 2027' })

        const picker = pickerOf(el), { btnPrev, btnNext } = picker.datepicker.calendarHolder

        expect(ymd(picker.selected)).toEqual([2027, 1, 22])
        expect(btnPrev.disabled).toBe(true)
        expect(btnNext.disabled).toBe(false)
    })

    it('rejects values beyond the limits', () => {
        const el = input()

        duDatepicker(el, { minYear: 2026 })

        expect(() => duDatepicker(el, 'setValue', '12/31/2025')).toThrow(/beyond the selectable date/)
        expect(() => duDatepicker(el, 'setValue', 'not a date')).toThrow(/Invalid date value/)
    })

    it('ignores an initial value that is not a date', () => {
        const el = input('soon')

        duDatepicker(el)

        expect(pickerOf(el).date).toBeNull()
        expect(el.value).toBe('soon')
    })
})

describe('range mode', () => {
    it('selects a range and reports both dates in outFormat', () => {
        const el = input(), dateChanged = vi.fn()

        duDatepicker(el, { range: true, outFormat: 'yyyy-mm-dd', events: { dateChanged } })

        const picker = pickerOf(el)

        picker.show()
        expect(picker.datepicker.header.selectedDate.textContent).toBe('Start date – End date')

        dateButton(el, 5).click()
        dateButton(el, 9).click()

        expect(picker.datepicker.header.selectedDate.textContent).toBe('Wed, Aug 5 – Sun, Aug 9')
        expect(dates(el).filter(b => b.classList.contains('in-range')).map(b => b.dataset.date)).toEqual(['6', '7', '8'])

        picker.datepicker.calendarHolder.buttons.btnOk.click()

        expect(el.value).toBe('08/05/2026-08/09/2026')
        expect(el.dataset.rangeFrom).toBe('2026-08-05')
        expect(el.dataset.rangeTo).toBe('2026-08-09')

        const data = dateChanged.mock.calls[0][0] as RangeDateChangedData

        expect(data.dateFrom).toBe('2026-08-05')
        expect(data.dateTo).toBe('2026-08-09')
        expect(data.value).toBe('08/05/2026-08/09/2026')
    })

    it('fills the from and to targets', () => {
        const el = input('08/05/2026-08/09/2026'), from = input('', { id: 'from' }), to = input('', { id: 'to' })

        duDatepicker(el, { range: true, fromTarget: '#from', toTarget: to })

        expect(el.hidden).toBe(true)
        expect([from.value, from.getAttribute('value')]).toEqual(['08/05/2026', '08/05/2026'])
        // v2 wrote the start date to the `value` attribute of the end input
        expect([to.value, to.getAttribute('value')]).toEqual(['08/09/2026', '08/09/2026'])
        expect(from.readOnly && to.readOnly).toBe(true)

        duDatepicker(el, 'destroy')
        expect(el.hidden).toBe(false)
        expect(from.readOnly || to.readOnly).toBe(false)
    })

    it('accepts dashed formats, a [from, to] pair, a single date and the onRangeFormat callback', () => {
        const el = input()

        duDatepicker(el, {
            range: true, format: 'yyyy-mm-dd',
            events: { onRangeFormat: (from, to) => `${from.getDate()} to ${to.getDate()}` }
        })

        duDatepicker(el, 'setValue', '2026-08-01-2026-08-05')
        expect(el.value).toBe('1 to 5')

        duDatepicker(el, 'setValue', [new Date(2026, 7, 9), '2026-08-07'])
        expect(ymd(pickerOf(el).dateFrom)).toEqual([2026, 8, 7])
        expect(ymd(pickerOf(el).dateTo)).toEqual([2026, 8, 9])

        duDatepicker(el, 'setValue', '2026-08-03')
        expect(el.value).toBe('3 to 3')
    })

    it('shows a one-day range as a single date in the header', () => {
        const el = input()

        duDatepicker(el, { range: true })

        const picker = pickerOf(el), header = picker.datepicker.header.selectedDate

        picker.show()
        expect(header.textContent).toBe('Start date – End date')

        dateButton(el, 10).click()
        expect(header.textContent).toBe('Mon, Aug 10 – End date')

        dateButton(el, 10).click()
        expect(header.textContent).toBe('Mon, Aug 10')

        // the range is complete: the next click starts a new one
        dateButton(el, 12).click()
        expect(header.textContent).toBe('Wed, Aug 12 – End date')
    })

    it("rangeReselect 'restart' (default): a click on a complete range starts a new one", () => {
        const el = input('08/10/2026-08/20/2026')

        duDatepicker(el, { range: true })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 12).click()
        expect([ymd(picker.rangeFrom), picker.rangeTo]).toEqual([[2026, 8, 12], null])

        // the end is chosen as before: a date before the start moves the start
        dateButton(el, 8).click()
        expect([ymd(picker.rangeFrom), picker.rangeTo]).toEqual([[2026, 8, 8], null])

        dateButton(el, 15).click()
        expect([ymd(picker.rangeFrom), ymd(picker.rangeTo)]).toEqual([[2026, 8, 8], [2026, 8, 15]])

        // no preview while a click would start over
        dateButton(el, 20).dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
        expect(dates(el).some(b => /preview/.test(b.className))).toBe(false)
    })

    it("rangeReselect 'nearest': a click moves the nearest end of the range", () => {
        const el = input('08/10/2026-08/20/2026')

        duDatepicker(el, { range: true, rangeReselect: 'nearest' })

        const picker = pickerOf(el), range = () => [ymd(picker.rangeFrom), ymd(picker.rangeTo)]

        picker.show()
        dateButton(el, 12).click()
        expect(range()).toEqual([[2026, 8, 12], [2026, 8, 20]])

        dateButton(el, 18).click()
        expect(range()).toEqual([[2026, 8, 12], [2026, 8, 18]])

        dateButton(el, 25).click()
        expect(range()).toEqual([[2026, 8, 12], [2026, 8, 25]])

        dateButton(el, 22).dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
        expect(dateButton(el, 22).classList.contains('range-to-preview')).toBe(true)
    })

    it("rangeReselect 'nearest' still starts over past maxRange", () => {
        const el = input('08/10/2026-08/14/2026')

        duDatepicker(el, { range: true, rangeReselect: 'nearest', maxRange: 7 })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 16).click()
        expect(ymd(picker.rangeTo)).toEqual([2026, 8, 16])

        dateButton(el, 17).click()
        expect([ymd(picker.rangeFrom), picker.rangeTo]).toEqual([[2026, 8, 17], null])
    })

    it('does not commit a range containing a disabled date', () => {
        const el = input()

        duDatepicker(el, { range: true, disabledDates: ['08/07/2026'] })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 5).click()
        dateButton(el, 9).click()
        picker.datepicker.calendarHolder.buttons.btnOk.click()

        expect(el.value).toBe('')
        expect(picker.visible).toBe(true)
    })
})

describe('multiple mode', () => {
    it('toggles dates, sorts them and clears', () => {
        const el = input(), dateChanged = vi.fn()

        duDatepicker(el, { multiple: true, clearBtn: true, events: { dateChanged } })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 20).click()
        dateButton(el, 3).click()
        dateButton(el, 9).click()
        dateButton(el, 9).click()

        expect(picker.datepicker.header.selectedDate.textContent).toBe('Mon, Aug 3 +1')

        picker.datepicker.calendarHolder.buttons.btnOk.click()
        expect(el.value).toBe('08/03/2026,08/20/2026')

        picker.show()
        picker.datepicker.calendarHolder.buttons.btnClear.click()
        // v2 parsed the empty value into an Invalid Date
        expect(el.value).toBe('')
        expect(picker.dates).toEqual([])
        expect(dateChanged).toHaveBeenLastCalledWith({ _dates: [], dates: [] }, picker)
    })

    it('rejects a comma in the format', () => {
        expect(() => duDatepicker(input(), { multiple: true, format: 'mmm d, yyyy' })).toThrow(/comma/)
    })
})

describe('views', () => {
    it('drills down from the years view to the months view', () => {
        const el = input('08/05/2026')

        duDatepicker(el)

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        holder.btnView.click()
        expect(picker.viewMode).toBe('years')
        expect(holder.btnView.getAttribute('aria-expanded')).toBe('true')
        expect(holder.yearsView.querySelector('.selected')?.textContent).toBe('2026')

        holder.yearsView.querySelector<HTMLButtonElement>('[data-year="2030"]')?.click()
        expect(picker.viewMode).toBe('months')
        expect(holder.viewLabel.textContent).toBe('2030')

        holder.monthsView.querySelector<HTMLButtonElement>('[data-month="1"]')?.click()
        expect(picker.viewMode).toBe('calendar')
        expect(holder.viewLabel.textContent).toBe('February 2030')
        // picking a year or month only navigates
        expect(ymd(picker.selected)).toEqual([2026, 8, 5])
    })

    it('slides to the next month', () => {
        const el = input()

        duDatepicker(el)

        const picker = pickerOf(el)

        picker.show()
        picker.datepicker.calendarHolder.btnNext.click()
        expect(picker.datepicker.calendarHolder.viewLabel.textContent).toBe('September 2026')

        vi.advanceTimersByTime(250)
        expect(dates(el)).toHaveLength(30)
        expect(picker.animating).toBe(false)
    })

    it('moves the focus between dates with the keyboard, across months', () => {
        const el = input('08/31/2026')

        duDatepicker(el)

        const picker = pickerOf(el)

        picker.show()
        expect(document.activeElement).toBe(dateButton(el, 31))

        dateButton(el, 31).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
        expect(document.activeElement).toBe(dateButton(el, 30))

        dateButton(el, 30).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
        vi.advanceTimersByTime(250)

        expect(picker.datepicker.calendarHolder.viewLabel.textContent).toBe('September 2026')
        expect(document.activeElement).toBe(dateButton(el, 6))
    })
})

describe('show and hide', () => {
    it('restores the focus to the input and fires the callbacks', () => {
        const el = input(), shown = vi.fn(), hidden = vi.fn()

        duDatepicker(el, { events: { shown, hidden } })

        const picker = pickerOf(el)

        el.click()
        expect(picker.visible).toBe(true)
        expect(picker.datepicker.container.classList.contains('dp__open')).toBe(true)
        expect(document.body.getAttribute('datepicker-display')).toBe('on')
        expect(shown).toHaveBeenCalledTimes(1)

        picker.datepicker.wrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(document.activeElement).toBe(el)
        expect(document.body.hasAttribute('datepicker-display')).toBe(false)

        vi.advanceTimersByTime(200)
        expect(picker.datepicker.container.classList.contains('dp__open')).toBe(false)
        expect(hidden).toHaveBeenCalledTimes(1)
    })

    it('does not open for a disabled input, and ignores OK if it was disabled while open', () => {
        const el = input(), fieldset = document.createElement('fieldset')

        document.body.appendChild(fieldset)
        fieldset.appendChild(el)
        duDatepicker(el)

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 20).click()
        fieldset.disabled = true
        picker.datepicker.calendarHolder.buttons.btnOk.click()

        expect(el.value).toBe('')
        expect(picker.visible).toBe(false)

        picker.show()
        expect(picker.visible).toBe(false)
    })

    it('inline: closes on an outside press without taking the focus back', () => {
        const el = input(), other = input()

        duDatepicker(el, { inline: true })

        const picker = pickerOf(el)

        picker.show()
        expect(picker.datepicker.container.getAttribute('inline')).toBe('true')
        expect(picker.datepicker.header.wrapper.isConnected).toBe(false)

        other.focus()
        other.dispatchEvent(new Event('pointerdown', { bubbles: true }))

        expect(picker.visible).toBe(false)
        expect(document.activeElement).toBe(other)
    })

    it('destroy restores the input and removes the date picker', () => {
        const el = input('08/05/2026')

        el.readOnly = false
        duDatepicker(el)
        pickerOf(el).show()
        duDatepicker(el, 'destroy')

        expect(el.readOnly).toBe(false)
        expect(el._duDatepicker).toBeUndefined()
        expect(document.querySelector('.dcalendarpicker')).toBeNull()
        expect(document.body.hasAttribute('datepicker-display')).toBe(false)

        el.click()
        expect(document.querySelector('.dcalendarpicker')).toBeNull()
    })
})

describe('theme and dark mode', () => {
    it('applies dark mode alongside the theme, with data-dark-mode taking precedence', () => {
        const plain = input(), dark = input(), on = input('', { 'data-dark-mode': '' }),
            off = input('', { 'data-dark-mode': 'false' }), themed = input('', { 'data-theme': 'red' })

        duDatepicker(plain, { theme: 'green' })
        duDatepicker(dark, { theme: 'green', darkMode: true })
        duDatepicker(on)
        duDatepicker(off, { darkMode: true })
        duDatepicker(themed, { theme: 'green' })

        const wrapper = (el: PickerHost) => pickerOf(el).datepicker.wrapper,
            isDark = (el: PickerHost) => wrapper(el).classList.contains('dudp--dark')

        expect(isDark(plain)).toBe(false)
        expect(isDark(dark)).toBe(true)
        expect(wrapper(dark).dataset.theme).toBe('green')
        expect(isDark(on)).toBe(true)
        expect(isDark(off)).toBe(false)
        expect(wrapper(themed).dataset.theme).toBe('red')

        duDatepicker(plain, 'setDarkMode', true)
        expect(isDark(plain)).toBe(true)
    })

    it("follows the system color scheme with darkMode 'auto'", () => {
        const listeners = new Set<(e: MediaQueryListEvent) => void>()
        const query = {
            matches: true,
            addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.add(fn),
            removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.delete(fn)
        }
        const matchMedia = vi.fn(() => query)

        vi.stubGlobal('matchMedia', matchMedia)

        try {
            const el = input(), attr = input('', { 'data-dark-mode': 'auto' })

            duDatepicker(el, { darkMode: 'auto' })
            duDatepicker(attr)

            const isDark = (e: PickerHost) => pickerOf(e).datepicker.wrapper.classList.contains('dudp--dark')

            expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)')
            expect(isDark(el) && isDark(attr)).toBe(true)

            listeners.forEach(fn => fn({ matches: false } as MediaQueryListEvent))
            expect(isDark(el) || isDark(attr)).toBe(false)

            duDatepicker(el, 'setDarkMode', false)
            duDatepicker(attr, 'destroy')
            expect(listeners.size).toBe(0)
        } finally {
            vi.unstubAllGlobals()
        }
    })
})

describe('options', () => {
    it('merges callbacks from defaults and options, and resolves an i18n preset name from defaults', () => {
        const ready = vi.fn(), shown = vi.fn(), el = input()

        duDatepicker.defaults({ i18n: 'de', events: { ready } })
        duDatepicker(el, { events: { shown } })

        const picker = pickerOf(el)

        picker.show()

        expect(ready).toHaveBeenCalledTimes(1)
        expect(shown).toHaveBeenCalledTimes(1)
        expect(picker.datepicker.calendarHolder.buttons.btnCancel.textContent).toBe('Abbrechen')
        expect(picker.datepicker.header.headline.textContent).toBe('Datum auswählen')
    })

    it('accepts selectFormat as an alias of selectedFormat', () => {
        const el = input('08/05/2026')

        duDatepicker(el, { selectFormat: 'mmmm d' })

        expect(pickerOf(el).datepicker.header.selectedDate.textContent).toBe('August 5')
    })

    it('throws on an unknown locale', () => {
        expect(() => duDatepicker(input(), { i18n: 'xx' })).toThrow(/unknown locale "xx"/)
    })

    it('setI18n formats the committed value again, not the uncommitted selection', () => {
        const el = input('August 5, 2026')

        duDatepicker(el, { format: 'mmmm d, yyyy' })

        const picker = pickerOf(el)

        picker.show()
        dateButton(el, 20).click()
        duDatepicker(el, 'setI18n', 'de')

        expect(el.value).toBe('August 5, 2026')
        expect(picker.datepicker.calendarHolder.viewLabel.textContent).toBe('August 2026')

        duDatepicker(el, 'setI18n', 'fr')
        expect(el.value).toBe('août 5, 2026')
    })

    it('accepts a plain i18n object without narrowDays or dict', () => {
        const el = input()
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

        duDatepicker(el, {
            i18n: { months: 'January_February_March_April_May_June_July_August_September_October_November_December'.split('_'),
                shortMonths: 'Jan_Feb_Mar_Apr_May_Jun_Jul_Aug_Sep_Oct_Nov_Dec'.split('_'), days, shortDays: days,
                shorterDays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], firstDay: 1 }
        })

        const picker = pickerOf(el)

        expect(picker.datepicker.calendarHolder.buttons.btnOk.textContent).toBe('OK')
        expect(picker.datepicker.calendarHolder.calendarViews.children[1].querySelector('.dudp__weekdays span')?.textContent).toBe('Mo')
    })
})

describe('today button', () => {
    it('is hidden by default', () => {
        const el = input()

        duDatepicker(el)

        expect(pickerOf(el).datepicker.calendarHolder.btnToday.isConnected).toBe(false)
    })

    it("moves the view to today's month without selecting it, from any view", () => {
        const el = input('03/10/2025')

        duDatepicker(el, { todayBtn: true })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        expect(holder.btnToday.getAttribute('aria-label')).toBe('Today')

        holder.btnToday.click()
        expect(holder.viewLabel.textContent).toBe('August 2026')
        expect(dateButton(el, 17).tabIndex).toBe(0)
        expect(ymd(picker.selected)).toEqual([2025, 3, 10])

        holder.btnView.click()
        expect(picker.viewMode).toBe('years')

        holder.btnToday.click()
        expect(picker.viewMode).toBe('calendar')
        expect(holder.viewLabel.textContent).toBe('August 2026')
    })

    it('slides from an adjacent month', () => {
        const el = input('07/10/2026')

        duDatepicker(el, { todayBtn: true })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        holder.btnToday.click()
        expect(picker.animating).toBe(true)
        expect(holder.viewLabel.textContent).toBe('August 2026')

        vi.advanceTimersByTime(250)
        expect(dates(el)).toHaveLength(31)
    })
})

describe('swipe', () => {
    function pointer(target: Element, type: string, x: number, y = 100) {
        target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }))
    }

    function swipe(target: Element, dx: number, dy = 0) {
        pointer(target, 'pointerdown', 200)
        pointer(target, 'pointermove', 200 + dx / 2, 100 + dy / 2)
        pointer(target, 'pointermove', 200 + dx, 100 + dy)
        pointer(target, 'pointerup', 200 + dx, 100 + dy)
    }

    it('drags the calendar with the finger and moves the month', () => {
        const el = input('08/05/2026')

        duDatepicker(el)

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()

        const target = dateButton(el, 12)

        pointer(target, 'pointerdown', 200)
        pointer(target, 'pointermove', 140)
        expect((holder.calendarViews.children[1] as HTMLElement).style.transform).toBe('translateX(calc(-100% - 60px))')

        pointer(target, 'pointerup', 80)
        expect((holder.calendarViews.children[1] as HTMLElement).style.transform).toBe('')
        expect(holder.viewLabel.textContent).toBe('September 2026')

        // the click that follows the swipe does not select the date under the finger
        target.click()
        expect(ymd(picker.selected)).toEqual([2026, 8, 5])

        vi.advanceTimersByTime(250)
        swipe(dateButton(el, 12), 120)
        expect(holder.viewLabel.textContent).toBe('August 2026')
    })

    it('ignores vertical gestures and mouse drags, and snaps back at the limits', () => {
        const el = input('', { 'data-maxdate': 'today' })

        duDatepicker(el)

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        swipe(holder.calendarViews, -40, -120)
        expect(holder.viewLabel.textContent).toBe('August 2026')

        holder.calendarViews.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 2, pointerType: 'mouse', isPrimary: true, clientX: 200 }))
        holder.calendarViews.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 2, pointerType: 'mouse', isPrimary: true, clientX: 50 }))
        holder.calendarViews.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 2, pointerType: 'mouse', isPrimary: true, clientX: 50 }))
        expect(holder.viewLabel.textContent).toBe('August 2026')

        swipe(holder.calendarViews, -120)
        expect(holder.viewLabel.textContent).toBe('August 2026')
        expect(holder.calendarViews.children[1].classList.contains('dp__snap')).toBe(true)

        vi.advanceTimersByTime(250)
        expect(holder.calendarViews.children[1].classList.contains('dp__snap')).toBe(false)
    })
})

describe('month picker', () => {
    it('selects a month, steps through years and formats as mmmm yyyy', () => {
        const el = input()

        duDatepicker(el, { type: 'month' })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        expect(picker.viewMode).toBe('months')
        expect(picker.datepicker.header.headline.textContent).toBe('Select month')
        expect(picker.datepicker.header.selectedDate.textContent).toBe('Aug 2026')
        expect(holder.viewLabel.textContent).toBe('2026')
        expect(holder.btnNext.classList.contains('dp__hidden')).toBe(false)
        expect(holder.monthsView.querySelector<HTMLElement>('.selected')?.dataset.month).toBe('7')

        holder.btnNext.click()
        expect(holder.viewLabel.textContent).toBe('2027')
        expect(holder.monthsView.querySelector('.selected')).toBeNull()

        holder.monthsView.querySelector<HTMLButtonElement>('[data-month="2"]')?.click()
        expect(picker.datepicker.header.selectedDate.textContent).toBe('Mar 2027')

        holder.buttons.btnOk.click()
        expect(el.value).toBe('March 2027')
        expect(ymd(picker.date)).toEqual([2027, 3, 1])
    })

    it('reads values, applies the limits to whole months and opens the years view', () => {
        const el = input('September 2026')

        duDatepicker(el, { type: 'month', minDate: '08/15/2026' })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        expect(ymd(picker.date)).toEqual([2026, 9, 1])

        picker.show()
        expect(holder.monthsView.querySelector<HTMLButtonElement>('[data-month="7"]')?.disabled).toBe(false)
        expect(holder.monthsView.querySelector<HTMLButtonElement>('[data-month="6"]')?.disabled).toBe(true)
        expect(holder.btnPrev.disabled).toBe(true)

        holder.btnView.click()
        expect(picker.viewMode).toBe('years')

        holder.yearsView.querySelector<HTMLButtonElement>('[data-year="2028"]')?.click()
        expect(picker.viewMode).toBe('months')
        expect(holder.viewLabel.textContent).toBe('2028')

        picker.setValue(new Date(2026, 9, 20))
        expect(el.value).toBe('October 2026')
        expect(ymd(picker.date)).toEqual([2026, 10, 1])
    })

    it('swipes through years', () => {
        const el = input()

        duDatepicker(el, { type: 'month' })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder, views = holder.views
        const pointer = (type: string, x: number) =>
            views.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: 0 }))

        picker.show()
        pointer('pointerdown', 200)
        pointer('pointermove', 100)
        pointer('pointerup', 100)
        expect(holder.viewLabel.textContent).toBe('2027')
    })

    it('rejects range mode', () => {
        expect(() => duDatepicker(input(), { type: 'month', range: true })).toThrow(/Range mode/)
    })
})

describe('year picker', () => {
    it('selects a year', () => {
        const el = input()

        duDatepicker(el, { type: 'year', minYear: 2020, auto: true })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        expect(picker.viewMode).toBe('years')
        expect(holder.btnView.disabled).toBe(true)
        expect(holder.viewLabel.textContent).toBe('2020 – 2051')
        expect(holder.yearsView.querySelector('.selected')?.textContent).toBe('2026')

        holder.yearsView.querySelector<HTMLButtonElement>('[data-year="2030"]')?.click()
        expect(el.value).toBe('2030')
        expect(ymd(picker.date)).toEqual([2030, 1, 1])
    })

    it('toggles years in multiple mode', () => {
        const el = input('2024,2025')

        duDatepicker(el, { type: 'year', multiple: true })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        picker.show()
        holder.yearsView.querySelector<HTMLButtonElement>('[data-year="2024"]')?.click()
        holder.yearsView.querySelector<HTMLButtonElement>('[data-year="2027"]')?.click()
        expect(Array.from(holder.yearsView.querySelectorAll('.selected')).map(b => b.textContent)).toEqual(['2025', '2027'])

        holder.buttons.btnOk.click()
        expect(el.value).toBe('2025,2027')
    })
})

describe('Buddhist Era', () => {
    it('shows and reads years 543 years ahead', () => {
        const el = input('17/08/2569'), changed = vi.fn()

        duDatepicker(el, { buddhistEra: true, format: 'dd/mm/yyyy', events: { dateChanged: changed } })

        const picker = pickerOf(el), holder = picker.datepicker.calendarHolder

        expect(ymd(picker.date)).toEqual([2026, 8, 17])

        picker.show()
        expect(holder.viewLabel.textContent).toBe('August 2569')
        expect(dateButton(el, 20).getAttribute('aria-label')).toBe('Thursday, August 20, 2569')

        dateButton(el, 20).click()
        holder.buttons.btnOk.click()
        expect(el.value).toBe('20/08/2569')
        expect((changed.mock.calls[0][0] as SingleDateChangedData).date).toBe('20/08/2569')

        picker.show()
        holder.btnView.click()

        const year = holder.yearsView.querySelector<HTMLElement>('.selected')

        expect(year?.textContent).toBe('2569')
        expect(year?.dataset.year).toBe('2026')
    })
})

describe('range limit', () => {
    it('disables dates too far from the start, and starts over past the limit', () => {
        const el = input()

        duDatepicker(el, { range: true, maxRange: 7 })

        const picker = pickerOf(el), disabled = (day: number) => dateButton(el, day).classList.contains('disabled')

        picker.show()
        dateButton(el, 10).click()
        expect([disabled(3), disabled(4), disabled(16), disabled(17)]).toEqual([true, false, false, true])

        dateButton(el, 17).click()
        expect(picker.rangeTo).toBeNull()

        dateButton(el, 16).click()
        expect(ymd(picker.rangeTo)).toEqual([2026, 8, 16])
        expect(disabled(17)).toBe(false)

        // 10 - 20 is longer than 7 days: 20 starts a new range
        dateButton(el, 20).click()
        expect(ymd(picker.rangeFrom)).toEqual([2026, 8, 20])
        expect(picker.rangeTo).toBeNull()

        dateButton(el, 22).click()
        picker.datepicker.calendarHolder.buttons.btnOk.click()
        expect(el.value).toBe('08/20/2026-08/22/2026')
    })

    it('can be changed with setMaxRange', () => {
        const el = input()

        duDatepicker(el, { range: true })
        duDatepicker(el, 'setMaxRange', 3)

        pickerOf(el).show()
        dateButton(el, 10).click()
        expect(dateButton(el, 12).classList.contains('disabled')).toBe(false)
        expect(dateButton(el, 13).classList.contains('disabled')).toBe(true)
    })
})
