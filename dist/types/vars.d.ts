import type { DatePickerConfig } from './types.js';
/** Property name under which the picker instance is stored on its input element */
export declare const DATA_KEY = "_duDatepicker";
/** Default date picker input query selector */
export declare const DEFAULT_CLASS = ".duDatepicker-input";
/** Duration of the month slide and view switch animations (ms) */
export declare const ANIM_DURATION = 250;
/** Duration of the hide animation (ms) */
export declare const HIDE_DURATION = 200;
/** Year offset of the Buddhist Era */
export declare const BUDDHIST_ERA_OFFSET = 543;
/** Formats a month or year picker defaults to, in place of `format` and `selectedFormat` */
export declare const TYPE_FORMATS: {
    readonly month: {
        readonly format: 'mmmm yyyy';
        readonly selectedFormat: 'mmm yyyy';
    };
    readonly year: {
        readonly format: 'yyyy';
        readonly selectedFormat: 'yyyy';
    };
};
/** Number of weeks rendered per month, so that the calendar keeps its height */
export declare const WEEKS = 6;
/** Default date picker configurations */
export declare const DEFAULTS: Readonly<DatePickerConfig>;
/** Icons (Material Symbols) */
export declare const ICONS: {
    prev: string;
    next: string;
    today: string;
    dropdown: string;
};
