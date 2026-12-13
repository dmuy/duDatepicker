import duDatepicker from './duDatepicker.js'
import { withoutUndefined } from './helpers.js'
import type { DateInput, DatePickerEvents, DatePickerOptions, DatePickerSetters, LocaleData } from './types.js'

/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    component(name: string, definition: object): unknown
    directive(name: string, definition: object): unknown
}

/** Vue 2 `createElement` */
type CreateElement = (tag: string, data?: object) => unknown

interface ComponentInstance extends DatePickerEvents {
    $el: HTMLInputElement
    $emit(event: string, ...args: unknown[]): void
    options?: DatePickerOptions
    destroy(): void
}

/**
 * Vue 2 plugin; registers the `<du-datepicker />` component and the `v-du-datepicker` directive
 */
const plugin = {
    install(Vue: Vue2Constructor, options?: DatePickerOptions): void {
        if (options) duDatepicker.defaults(options)

        // <du-datepicker /> component
        Vue.component('duDatepicker', {
            render(this: ComponentInstance, createElement: CreateElement) {
                return createElement('input', {
                    domProps: { type: 'text' },
                    on: {
                        datechanged: (e: Event) => this.$emit('datechanged', e)
                    }
                })
            },
            props: {
                options: { type: Object },
                ready: { type: Function },
                dateChanged: { type: Function },
                onRangeFormat: { type: Function },
                shown: { type: Function },
                hidden: { type: Function }
            },
            methods: {
                show(this: ComponentInstance) { duDatepicker(this.$el, 'show') },
                hide(this: ComponentInstance) { duDatepicker(this.$el, 'hide') },
                destroy(this: ComponentInstance) { duDatepicker(this.$el, 'destroy') },
                setValue(this: ComponentInstance, value: DateInput | DateInput[] | null) { duDatepicker(this.$el, 'setValue', value) },
                setTheme(this: ComponentInstance, theme: string) { duDatepicker(this.$el, 'setTheme', theme) },
                setDarkMode(this: ComponentInstance, mode: boolean | 'auto') { duDatepicker(this.$el, 'setDarkMode', mode) },
                setMinDate(this: ComponentInstance, date: DateInput | null) { duDatepicker(this.$el, 'setMinDate', date) },
                setMaxDate(this: ComponentInstance, date: DateInput | null) { duDatepicker(this.$el, 'setMaxDate', date) },
                setMinYear(this: ComponentInstance, year: number | null) { duDatepicker(this.$el, 'setMinYear', year) },
                setMaxYear(this: ComponentInstance, year: number | null) { duDatepicker(this.$el, 'setMaxYear', year) },
                setPriorYears(this: ComponentInstance, years: number) { duDatepicker(this.$el, 'setPriorYears', years) },
                setLaterYears(this: ComponentInstance, years: number) { duDatepicker(this.$el, 'setLaterYears', years) },
                setDisabled(this: ComponentInstance, dates: DateInput[]) { duDatepicker(this.$el, 'setDisabled', dates) },
                setDisabledDays(this: ComponentInstance, days: string[]) { duDatepicker(this.$el, 'setDisabledDays', days) },
                setMaxRange(this: ComponentInstance, days: number | null) { duDatepicker(this.$el, 'setMaxRange', days) },
                setI18n(this: ComponentInstance, i18n: string | LocaleData) { duDatepicker(this.$el, 'setI18n', i18n) },
                set(this: ComponentInstance, setters: DatePickerSetters) { duDatepicker(this.$el, 'set', setters) }
            },
            mounted(this: ComponentInstance) {
                const options = this.options || {}

                duDatepicker(this.$el, {
                    ...options,
                    events: {
                        ...options.events,
                        ...withoutUndefined({
                            ready: this.ready, dateChanged: this.dateChanged, onRangeFormat: this.onRangeFormat, shown: this.shown, hidden: this.hidden
                        })
                    }
                })
            },
            beforeDestroy(this: ComponentInstance) {
                this.destroy()
            }
        })

        // v-du-datepicker directive
        Vue.directive('du-datepicker', {
            bind(el: HTMLInputElement, binding: { value?: DatePickerOptions }) {
                duDatepicker(el, binding.value)
            },
            unbind(el: HTMLInputElement) {
                duDatepicker(el, 'destroy')
            }
        })
    }
}

export default plugin
