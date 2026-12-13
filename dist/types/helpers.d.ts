import type { DateChangedData, DatePickerConfig, DatePickerOptions } from './types.js';
/** Event dispatched on the input with the change data on both `detail` and `data` */
export type DateChangedEvent = CustomEvent<DateChangedData> & {
    data: DateChangedData;
};
/**
 * Creates an HTML element
 * @param tag HTML tag name
 * @param attributes Attributes to set
 * @param text Text content
 */
export declare function createElem<K extends keyof HTMLElementTagNameMap>(tag: K, attributes?: Record<string, string | number> | null, text?: string | number): HTMLElementTagNameMap[K];
/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export declare function createButton(className: string, text?: string): HTMLButtonElement;
/**
 * Sets attributes on an element; `null` removes the attribute
 * @param el HTML element
 * @param attrs Attributes to set
 */
export declare function setAttributes(el: Element, attrs: Record<string, string | number | null>): void;
/**
 * Adds or removes a class
 * @param el HTML element
 * @param className Class name
 * @param force `true` to add, `false` to remove
 */
export declare function toggleClass(el: Element, className: string, force: boolean): void;
/**
 * Removes all child nodes
 * @param el HTML element
 */
export declare function empty(el: Element): void;
/**
 * Merges options in order, skipping `undefined` values; `events` are merged one level
 * deep so that callbacks from a later source don't discard those of an earlier one
 * @param base Base configuration
 * @param sources Options to merge in order
 */
export declare function mergeOptions(base: Readonly<DatePickerConfig>, ...sources: Array<DatePickerOptions | null | undefined>): DatePickerOptions;
export declare function mergeOptions(...sources: Array<DatePickerOptions | null | undefined>): DatePickerOptions;
/**
 * Triggers the `change` and `datechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export declare function triggerChange(el: HTMLInputElement, data: DateChangedData): void;
/**
 * Returns a copy of the object without its `undefined` properties
 * @param obj Source object
 */
export declare function withoutUndefined<T extends object>(obj: T): Partial<T>;
/**
 * Returns `true` if the value is an HTML element
 * @param value Value to check
 */
export declare function isElement(value: unknown): value is HTMLElement;
