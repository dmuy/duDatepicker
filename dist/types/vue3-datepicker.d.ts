import { type App, type Directive, type PropType } from 'vue';
import type { DateInput, DatePickerEvents, DatePickerOptions, DatePickerSetters, LocaleData } from './types.js';
type Callback<K extends keyof DatePickerEvents> = PropType<NonNullable<DatePickerEvents[K]>>;
/**
 * `<du-datepicker />` component
 */
export declare const DuDatepicker: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<DatePickerOptions>;
        default: undefined;
    };
    ready: {
        type: Callback<'ready'>;
        default: undefined;
    };
    dateChanged: {
        type: Callback<'dateChanged'>;
        default: undefined;
    };
    onRangeFormat: {
        type: Callback<'onRangeFormat'>;
        default: undefined;
    };
    shown: {
        type: Callback<'shown'>;
        default: undefined;
    };
    hidden: {
        type: Callback<'hidden'>;
        default: undefined;
    };
}>, {}, {}, {}, {
    show(): void;
    hide(): void;
    destroy(): void;
    setValue(value: DateInput | DateInput[] | null): void;
    setTheme(theme: string): void;
    setDarkMode(mode: boolean | 'auto'): void;
    setMinDate(date: DateInput | null): void;
    setMaxDate(date: DateInput | null): void;
    setMinYear(year: number | null): void;
    setMaxYear(year: number | null): void;
    setPriorYears(years: number): void;
    setLaterYears(years: number): void;
    setDisabled(dates: DateInput[]): void;
    setDisabledDays(days: string[]): void;
    setMaxRange(days: number | null): void;
    setI18n(i18n: string | LocaleData): void;
    set(setters: DatePickerSetters): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "datechanged"[], "datechanged", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<DatePickerOptions>;
        default: undefined;
    };
    ready: {
        type: Callback<'ready'>;
        default: undefined;
    };
    dateChanged: {
        type: Callback<'dateChanged'>;
        default: undefined;
    };
    onRangeFormat: {
        type: Callback<'onRangeFormat'>;
        default: undefined;
    };
    shown: {
        type: Callback<'shown'>;
        default: undefined;
    };
    hidden: {
        type: Callback<'hidden'>;
        default: undefined;
    };
}>> & Readonly<{
    onDatechanged?: ((...args: any[]) => any) | undefined;
}>, {
    options: DatePickerOptions;
    ready: (this: import("./picker.js").DatePicker, picker: import("./picker.js").DatePicker) => void;
    dateChanged: (this: import("./picker.js").DatePicker, data: import("./types.js").DateChangedData, picker: import("./picker.js").DatePicker) => void;
    onRangeFormat: (this: import("./picker.js").DatePicker, from: Date, to: Date, picker: import("./picker.js").DatePicker) => string;
    shown: (this: import("./picker.js").DatePicker, picker: import("./picker.js").DatePicker) => void;
    hidden: (this: import("./picker.js").DatePicker, picker: import("./picker.js").DatePicker) => void;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * `v-du-datepicker` directive
 */
export declare const vDuDatepicker: Directive<HTMLInputElement, DatePickerOptions | undefined>;
/**
 * Vue 3 plugin; registers the `<du-datepicker />` component and the `v-du-datepicker` directive
 */
declare const plugin: {
    install(app: App, options?: DatePickerOptions): void;
};
export default plugin;
