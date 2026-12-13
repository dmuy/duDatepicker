/**
 * CommonJS declarations: `require('@dmuy/datepicker')` returns the `duDatepicker` function itself (UMD build)
 */
type Esm = typeof import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } })

declare const duDatepicker: Esm['default']

declare namespace duDatepicker {
    export type DatePicker = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePicker
    export type Locale = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).Locale
    export type LocaleCode = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).LocaleCode
    export type DateChangedData = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DateChangedData
    export type DateChangedEvent = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DateChangedEvent
    export type DateInput = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DateInput
    export type DatePickerConfig = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerConfig
    export type DatePickerEvents = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerEvents
    export type DatePickerMethod = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerMethod
    export type DatePickerOptions = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerOptions
    export type DatePickerSetter = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerSetter
    export type DatePickerSetters = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerSetters
    export type DatePickerTarget = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerTarget
    export type DatePickerType = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerType
    export type DatePickerView = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).DatePickerView
    export type Dictionary = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).Dictionary
    export type LocaleData = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).LocaleData
    export type MultipleDateChangedData = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).MultipleDateChangedData
    export type RangeDateChangedData = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).RangeDateChangedData
    export type RangeReselect = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).RangeReselect
    export type SingleDateChangedData = import('./types/duDatepicker.js', { with: { 'resolution-mode': 'import' } }).SingleDateChangedData
}

export = duDatepicker
