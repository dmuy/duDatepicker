import { DATA_KEY, DEFAULT_CLASS, DEFAULTS, TYPE_FORMATS } from './vars.js'
import { mergeOptions, isElement } from './helpers.js'
import { i18n, resolveI18n } from './i18n.js'
import { DatePicker, type PickerHost } from './picker.js'
import type { DatePickerConfig, DatePickerMethod, DatePickerOptions, DatePickerSetters, DatePickerTarget } from './types.js'

export { DatePicker } from './picker.js'
export { Locale, type LocaleCode } from './i18n.js'
export type { DateChangedEvent } from './helpers.js'
export type {
    DateChangedData,
    DateInput,
    DatePickerConfig,
    DatePickerEvents,
    DatePickerMethod,
    DatePickerOptions,
    DatePickerSetter,
    DatePickerSetters,
    DatePickerTarget,
    DatePickerType,
    DatePickerView,
    Dictionary,
    LocaleData,
    MultipleDateChangedData,
    RangeDateChangedData,
    RangeReselect,
    SingleDateChangedData
} from './types.js'

const METHODS: readonly DatePickerMethod[] = [
    'setValue', 'setMinDate', 'setMaxDate', 'setMinYear', 'setMaxYear', 'setPriorYears', 'setLaterYears',
    'setTheme', 'setDarkMode', 'setDisabled', 'setDisabledDays', 'setMaxRange', 'setI18n', 'show', 'hide', 'destroy'
]

/** Options set through `duDatepicker.defaults()` */
let globalOptions: DatePickerOptions = {}

function isMethod(value: unknown): value is DatePickerMethod {
    return typeof value === 'string' && (METHODS as readonly string[]).indexOf(value) >= 0
}

function isElementList(value: unknown): value is ArrayLike<HTMLInputElement> {
    return Array.isArray(value)
        || (typeof NodeList !== 'undefined' && value instanceof NodeList)
        || (typeof HTMLCollection !== 'undefined' && value instanceof HTMLCollection)
}

/**
 * Resolves the configuration of a new date picker
 * @param options Options passed on initialization
 */
function resolveConfig(options: DatePickerOptions | undefined): DatePickerConfig {
    const { selectFormat, i18n: locale, ...merged } = mergeOptions(DEFAULTS, globalOptions, options),
        config = { ...merged, i18n: resolveI18n(locale || DEFAULTS.i18n) } as DatePickerConfig

    // `selectFormat` is the v2 name of `selectedFormat`
    const hasSelectedFormat = (options && options.selectedFormat !== undefined) || globalOptions.selectedFormat !== undefined

    if (selectFormat && !hasSelectedFormat) config.selectedFormat = selectFormat

    // month and year pickers have formats of their own, unless one is given
    if (config.type === 'month' || config.type === 'year') {
        const formats = TYPE_FORMATS[config.type],
            given = (name: 'format' | 'selectedFormat' | 'selectFormat') =>
                (options && options[name] !== undefined) || globalOptions[name] !== undefined

        if (!given('format')) config.format = formats.format
        if (!given('selectedFormat') && !given('selectFormat')) config.selectedFormat = formats.selectedFormat
    }

    // keep the defaults' arrays from being shared and mutated between date pickers
    config.disabledDates = (config.disabledDates || []).slice()
    config.disabledDays = (config.disabledDays || []).slice()

    return config
}

/**
 * Initializes date pickers on the inputs matching `.duDatepicker-input`
 * @param options Date picker options
 */
function duDatepicker(options?: DatePickerOptions): void
/**
 * Initializes date pickers on the target inputs
 * @param target Selector, input element, or list of input elements
 * @param options Date picker options
 */
function duDatepicker(target: DatePickerTarget, options?: DatePickerOptions): void
/**
 * Calls several setters on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method `'set'`
 * @param setters Setter names mapped to their argument (i.e. `{ setTheme: 'red', setMinDate: 'today' }`)
 */
function duDatepicker(target: DatePickerTarget, method: 'set', setters: DatePickerSetters): void
/**
 * Calls a date picker method on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method Method name
 * @param args Method arguments
 */
function duDatepicker<M extends DatePickerMethod>(target: DatePickerTarget, method: M, ...args: Parameters<DatePicker[M]>): void
function duDatepicker(...args: unknown[]): void {
    const [arg0, arg1, arg2] = args,
        arg0IsList = isElementList(arg0),
        arg0IsElem = isElement(arg0),
        hasTarget = typeof arg0 === 'string' || arg0IsList || arg0IsElem

    let inputs: ArrayLike<HTMLInputElement>

    if (typeof arg0 === 'string') inputs = document.querySelectorAll<HTMLInputElement>(arg0)
    else if (arg0IsList) inputs = arg0
    else if (arg0IsElem) inputs = [arg0 as HTMLInputElement]
    else inputs = document.querySelectorAll<HTMLInputElement>(DEFAULT_CLASS)

    const options = (!hasTarget && arg0 && typeof arg0 === 'object' ? arg0
        : hasTarget && arg1 && typeof arg1 === 'object' ? arg1 : undefined) as DatePickerOptions | undefined

    const method = hasTarget && typeof arg1 === 'string' ? arg1 : null

    if (method !== null && method !== 'set' && !isMethod(method))
        throw new Error(`duDatepicker: unknown method "${method}".`)

    const setters = method === 'set' && arg2 && typeof arg2 === 'object' && !Array.isArray(arg2) ? arg2 as Record<string, unknown> : null

    if (setters) {
        Object.keys(setters).forEach(name => {
            if (!isMethod(name) || name === 'show' || name === 'hide' || name === 'destroy')
                throw new Error(`duDatepicker: "${name}" can't be called with "set".`)
        })
    }

    Array.from(inputs).forEach(el => {
        const host = el as PickerHost
        let picker = host[DATA_KEY]

        if (!picker) {
            // nothing to destroy on an input that was never initialized
            if (method === 'destroy') return

            picker = host[DATA_KEY] = new DatePicker(host, resolveConfig(options))
        }

        if (setters) {
            const target = picker as unknown as Record<string, (value: unknown) => void>

            Object.keys(setters).forEach(name => target[name].call(picker, setters[name]))
        } else if (method !== null && method !== 'set') {
            (picker[method] as (...params: unknown[]) => void).apply(picker, args.slice(2))
        }
    })
}

/**
 * Sets the default options of date pickers initialized afterwards; replaces previously set defaults
 * @param options Default options
 */
duDatepicker.defaults = function (options: DatePickerOptions): void {
    globalOptions = mergeOptions(options)
}

/** Locale presets (i.e. `duDatepicker.i18n.ru`) and the `Locale` class */
duDatepicker.i18n = i18n

export default duDatepicker
