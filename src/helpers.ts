import type { DateChangedData, DatePickerConfig, DatePickerOptions } from './types.js'

/** Event dispatched on the input with the change data on both `detail` and `data` */
export type DateChangedEvent = CustomEvent<DateChangedData> & { data: DateChangedData }

/**
 * Creates an HTML element
 * @param tag HTML tag name
 * @param attributes Attributes to set
 * @param text Text content
 */
export function createElem<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attributes?: Record<string, string | number> | null,
    text?: string | number
): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag)

    if (attributes) setAttributes(el, attributes)
    if (text !== undefined) el.textContent = String(text)

    return el
}

/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export function createButton(className: string, text?: string): HTMLButtonElement {
    return createElem('button', { type: 'button', class: className }, text)
}

/**
 * Sets attributes on an element; `null` removes the attribute
 * @param el HTML element
 * @param attrs Attributes to set
 */
export function setAttributes(el: Element, attrs: Record<string, string | number | null>): void {
    Object.keys(attrs).forEach(name => {
        const value = attrs[name]

        if (value === null) el.removeAttribute(name)
        else el.setAttribute(name, String(value))
    })
}

/**
 * Adds or removes a class
 * @param el HTML element
 * @param className Class name
 * @param force `true` to add, `false` to remove
 */
export function toggleClass(el: Element, className: string, force: boolean): void {
    if (force) el.classList.add(className)
    else el.classList.remove(className)
}

/**
 * Removes all child nodes
 * @param el HTML element
 */
export function empty(el: Element): void {
    while (el.firstChild) el.removeChild(el.firstChild)
}

/**
 * Merges options in order, skipping `undefined` values; `events` are merged one level
 * deep so that callbacks from a later source don't discard those of an earlier one
 * @param base Base configuration
 * @param sources Options to merge in order
 */
export function mergeOptions(base: Readonly<DatePickerConfig>, ...sources: Array<DatePickerOptions | null | undefined>): DatePickerOptions
export function mergeOptions(...sources: Array<DatePickerOptions | null | undefined>): DatePickerOptions
export function mergeOptions(...sources: Array<DatePickerOptions | null | undefined>): DatePickerOptions {
    const merged: DatePickerOptions & { events: NonNullable<DatePickerOptions['events']> } = { events: {} }

    sources.forEach(source => {
        if (!source) return

        const { events, ...rest } = source

        Object.keys(rest).forEach(key => {
            const value = rest[key as keyof typeof rest]

            if (value !== undefined) (merged as unknown as Record<string, unknown>)[key] = value
        })

        if (events) {
            Object.keys(events).forEach(key => {
                const name = key as keyof typeof events

                if (events[name] !== undefined) (merged.events as Record<string, unknown>)[name] = events[name]
            })
        }
    })

    return merged
}

/**
 * Triggers the `change` and `datechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export function triggerChange(el: HTMLInputElement, data: DateChangedData): void {
    el.dispatchEvent(new Event('change', { bubbles: true }))

    const dateChanged = new CustomEvent<DateChangedData>('datechanged', { bubbles: true, detail: data }) as DateChangedEvent

    // kept for backward compatibility with v2 listeners that read `event.data`
    dateChanged.data = data

    el.dispatchEvent(dateChanged)
}

/**
 * Returns a copy of the object without its `undefined` properties
 * @param obj Source object
 */
export function withoutUndefined<T extends object>(obj: T): Partial<T> {
    const result: Partial<T> = {}

    ;(Object.keys(obj) as Array<keyof T>).forEach(key => {
        if (obj[key] !== undefined) result[key] = obj[key]
    })

    return result
}

/**
 * Returns `true` if the value is an HTML element
 * @param value Value to check
 */
export function isElement(value: unknown): value is HTMLElement {
    return typeof Element !== 'undefined' && value instanceof Element
}
