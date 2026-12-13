import { i18n } from './i18n.js';
import { DatePicker } from './picker.js';
import type { DatePickerMethod, DatePickerOptions, DatePickerSetters, DatePickerTarget } from './types.js';
export { DatePicker } from './picker.js';
export { Locale, type LocaleCode } from './i18n.js';
export type { DateChangedEvent } from './helpers.js';
export type { DateChangedData, DateInput, DatePickerConfig, DatePickerEvents, DatePickerMethod, DatePickerOptions, DatePickerSetter, DatePickerSetters, DatePickerTarget, DatePickerType, DatePickerView, Dictionary, LocaleData, MultipleDateChangedData, RangeDateChangedData, RangeReselect, SingleDateChangedData } from './types.js';
/**
 * Initializes date pickers on the inputs matching `.duDatepicker-input`
 * @param options Date picker options
 */
declare function duDatepicker(options?: DatePickerOptions): void;
declare namespace duDatepicker {
    var defaults: (options: DatePickerOptions) => void;
    export { i18n };
}
/**
 * Initializes date pickers on the target inputs
 * @param target Selector, input element, or list of input elements
 * @param options Date picker options
 */
declare function duDatepicker(target: DatePickerTarget, options?: DatePickerOptions): void;
/**
 * Calls several setters on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method `'set'`
 * @param setters Setter names mapped to their argument (i.e. `{ setTheme: 'red', setMinDate: 'today' }`)
 */
declare function duDatepicker(target: DatePickerTarget, method: 'set', setters: DatePickerSetters): void;
/**
 * Calls a date picker method on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method Method name
 * @param args Method arguments
 */
declare function duDatepicker<M extends DatePickerMethod>(target: DatePickerTarget, method: M, ...args: Parameters<DatePicker[M]>): void;
export default duDatepicker;
