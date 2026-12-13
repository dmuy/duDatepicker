import type { DatePickerOptions } from './types.js';
/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    component(name: string, definition: object): unknown;
    directive(name: string, definition: object): unknown;
}
/**
 * Vue 2 plugin; registers the `<du-datepicker />` component and the `v-du-datepicker` directive
 */
declare const plugin: {
    install(Vue: Vue2Constructor, options?: DatePickerOptions): void;
};
export default plugin;
