import { defineComponent, h, type App, type Directive, type PropType } from 'vue'
import duDatepicker from './duDatepicker.js'
import { withoutUndefined } from './helpers.js'
import type { DateInput, DatePickerEvents, DatePickerOptions, DatePickerSetters, LocaleData } from './types.js'

type Callback<K extends keyof DatePickerEvents> = PropType<NonNullable<DatePickerEvents[K]>>

/**
 * `<du-datepicker />` component
 */
export const DuDatepicker = defineComponent({
    name: 'DuDatepicker',
    props: {
        options: { type: Object as PropType<DatePickerOptions>, default: undefined },
        ready: { type: Function as Callback<'ready'>, default: undefined },
        dateChanged: { type: Function as Callback<'dateChanged'>, default: undefined },
        onRangeFormat: { type: Function as Callback<'onRangeFormat'>, default: undefined },
        shown: { type: Function as Callback<'shown'>, default: undefined },
        hidden: { type: Function as Callback<'hidden'>, default: undefined }
    },
    emits: ['datechanged'],
    methods: {
        show() { duDatepicker(this.$el as HTMLInputElement, 'show') },
        hide() { duDatepicker(this.$el as HTMLInputElement, 'hide') },
        destroy() { duDatepicker(this.$el as HTMLInputElement, 'destroy') },
        setValue(value: DateInput | DateInput[] | null) { duDatepicker(this.$el as HTMLInputElement, 'setValue', value) },
        setTheme(theme: string) { duDatepicker(this.$el as HTMLInputElement, 'setTheme', theme) },
        setDarkMode(mode: boolean | 'auto') { duDatepicker(this.$el as HTMLInputElement, 'setDarkMode', mode) },
        setMinDate(date: DateInput | null) { duDatepicker(this.$el as HTMLInputElement, 'setMinDate', date) },
        setMaxDate(date: DateInput | null) { duDatepicker(this.$el as HTMLInputElement, 'setMaxDate', date) },
        setMinYear(year: number | null) { duDatepicker(this.$el as HTMLInputElement, 'setMinYear', year) },
        setMaxYear(year: number | null) { duDatepicker(this.$el as HTMLInputElement, 'setMaxYear', year) },
        setPriorYears(years: number) { duDatepicker(this.$el as HTMLInputElement, 'setPriorYears', years) },
        setLaterYears(years: number) { duDatepicker(this.$el as HTMLInputElement, 'setLaterYears', years) },
        setDisabled(dates: DateInput[]) { duDatepicker(this.$el as HTMLInputElement, 'setDisabled', dates) },
        setDisabledDays(days: string[]) { duDatepicker(this.$el as HTMLInputElement, 'setDisabledDays', days) },
        setMaxRange(days: number | null) { duDatepicker(this.$el as HTMLInputElement, 'setMaxRange', days) },
        setI18n(i18n: string | LocaleData) { duDatepicker(this.$el as HTMLInputElement, 'setI18n', i18n) },
        set(setters: DatePickerSetters) { duDatepicker(this.$el as HTMLInputElement, 'set', setters) }
    },
    mounted() {
        const options = this.options || {}

        duDatepicker(this.$el as HTMLInputElement, {
            ...options,
            events: {
                ...options.events,
                ...withoutUndefined({
                    ready: this.ready, dateChanged: this.dateChanged, onRangeFormat: this.onRangeFormat, shown: this.shown, hidden: this.hidden
                })
            }
        })
    },
    beforeUnmount() {
        this.destroy()
    },
    render() {
        return h('input', {
            type: 'text',
            onDatechanged: (e: Event) => this.$emit('datechanged', e)
        })
    }
})

/**
 * `v-du-datepicker` directive
 */
export const vDuDatepicker: Directive<HTMLInputElement, DatePickerOptions | undefined> = {
    mounted(el, binding) { duDatepicker(el, binding.value) },
    beforeUnmount(el) { duDatepicker(el, 'destroy') }
}

/**
 * Vue 3 plugin; registers the `<du-datepicker />` component and the `v-du-datepicker` directive
 */
const plugin = {
    install(app: App, options?: DatePickerOptions): void {
        if (options) duDatepicker.defaults(options)

        app.component('duDatepicker', DuDatepicker)
        app.directive('du-datepicker', vDuDatepicker)
    }
}

export default plugin
