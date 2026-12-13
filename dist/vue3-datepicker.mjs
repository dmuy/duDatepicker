/*!Don't remove this!
 * duDatepicker v3.0.0 plugin
 * https://dmuy.github.io/duDatepicker/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
import { defineComponent, h } from 'vue';
import { d as duDatepicker, w as withoutUndefined } from './chunks/duDatepicker.mjs';

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const DuDatepicker = defineComponent({
  name: "DuDatepicker",
  props: {
    options: { type: Object, default: void 0 },
    ready: { type: Function, default: void 0 },
    dateChanged: { type: Function, default: void 0 },
    onRangeFormat: { type: Function, default: void 0 },
    shown: { type: Function, default: void 0 },
    hidden: { type: Function, default: void 0 }
  },
  emits: ["datechanged"],
  methods: {
    show() {
      duDatepicker(this.$el, "show");
    },
    hide() {
      duDatepicker(this.$el, "hide");
    },
    destroy() {
      duDatepicker(this.$el, "destroy");
    },
    setValue(value) {
      duDatepicker(this.$el, "setValue", value);
    },
    setTheme(theme) {
      duDatepicker(this.$el, "setTheme", theme);
    },
    setDarkMode(mode) {
      duDatepicker(this.$el, "setDarkMode", mode);
    },
    setMinDate(date) {
      duDatepicker(this.$el, "setMinDate", date);
    },
    setMaxDate(date) {
      duDatepicker(this.$el, "setMaxDate", date);
    },
    setMinYear(year) {
      duDatepicker(this.$el, "setMinYear", year);
    },
    setMaxYear(year) {
      duDatepicker(this.$el, "setMaxYear", year);
    },
    setPriorYears(years) {
      duDatepicker(this.$el, "setPriorYears", years);
    },
    setLaterYears(years) {
      duDatepicker(this.$el, "setLaterYears", years);
    },
    setDisabled(dates) {
      duDatepicker(this.$el, "setDisabled", dates);
    },
    setDisabledDays(days) {
      duDatepicker(this.$el, "setDisabledDays", days);
    },
    setMaxRange(days) {
      duDatepicker(this.$el, "setMaxRange", days);
    },
    setI18n(i18n) {
      duDatepicker(this.$el, "setI18n", i18n);
    },
    set(setters) {
      duDatepicker(this.$el, "set", setters);
    }
  },
  mounted() {
    const options = this.options || {};
    duDatepicker(this.$el, __spreadProps(__spreadValues({}, options), {
      events: __spreadValues(__spreadValues({}, options.events), withoutUndefined({
        ready: this.ready,
        dateChanged: this.dateChanged,
        onRangeFormat: this.onRangeFormat,
        shown: this.shown,
        hidden: this.hidden
      }))
    }));
  },
  beforeUnmount() {
    this.destroy();
  },
  render() {
    return h("input", {
      type: "text",
      onDatechanged: (e) => this.$emit("datechanged", e)
    });
  }
});
const vDuDatepicker = {
  mounted(el, binding) {
    duDatepicker(el, binding.value);
  },
  beforeUnmount(el) {
    duDatepicker(el, "destroy");
  }
};
const plugin = {
  install(app, options) {
    if (options) duDatepicker.defaults(options);
    app.component("duDatepicker", DuDatepicker);
    app.directive("du-datepicker", vDuDatepicker);
  }
};

export { DuDatepicker, plugin as default, vDuDatepicker };
