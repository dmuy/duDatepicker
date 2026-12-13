/*!Don't remove this!
 * duDatepicker v3.0.0 plugin
 * https://dmuy.github.io/duDatepicker/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
    typeof define === 'function' && define.amd ? define(factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.duDatepicker = factory());
})(this, (function () { 'use strict';

    var __defProp$2 = Object.defineProperty;
    var __getOwnPropSymbols$3 = Object.getOwnPropertySymbols;
    var __hasOwnProp$3 = Object.prototype.hasOwnProperty;
    var __propIsEnum$3 = Object.prototype.propertyIsEnumerable;
    var __defNormalProp$2 = (obj, key, value) => key in obj ? __defProp$2(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
    var __spreadValues$2 = (a, b) => {
      for (var prop in b || (b = {}))
        if (__hasOwnProp$3.call(b, prop))
          __defNormalProp$2(a, prop, b[prop]);
      if (__getOwnPropSymbols$3)
        for (var prop of __getOwnPropSymbols$3(b)) {
          if (__propIsEnum$3.call(b, prop))
            __defNormalProp$2(a, prop, b[prop]);
        }
      return a;
    };
    const DICT_DEFAULTS = Object.freeze({
      btnOk: "OK",
      btnCancel: "Cancel",
      btnClear: "Clear",
      btnToday: "Today",
      headline: "Select date",
      headlineMonth: "Select month",
      headlineYear: "Select year",
      startDate: "Start date",
      endDate: "End date"
    });
    class Locale {
      /**
       * Creates a locale
       * @param months Month names
       * @param shortMonths Short month names; defaults to the first 3 characters of `months`
       * @param days Day names, starting on Sunday
       * @param shortDays Short day names; defaults to the first 3 characters of `days`
       * @param shorterDays Shorter day names; defaults to the first 2 characters of `days`
       * @param firstDay First day of the week (1 - 7; Monday - Sunday)
       * @param dict UI texts; missing ones default to English
       * @param narrowDays Day names shown above the calendar; defaults to `shorterDays`
       */
      constructor(months, shortMonths, days, shortDays, shorterDays, firstDay = 7, dict, narrowDays) {
        this.months = months;
        this.shortMonths = shortMonths || months.map((x) => x.substring(0, 3));
        this.days = days;
        this.shortDays = shortDays || days.map((x) => x.substring(0, 3));
        this.shorterDays = shorterDays || days.map((x) => x.substring(0, 2));
        this.narrowDays = narrowDays || this.shorterDays;
        this.firstDay = firstDay;
        this.dict = __spreadValues$2(__spreadValues$2({}, DICT_DEFAULTS), dict);
      }
    }
    function resolveLocale(data) {
      return data instanceof Locale ? data : new Locale(data.months, data.shortMonths, data.days, data.shortDays, data.shorterDays, data.firstDay, data.dict, data.narrowDays);
    }
    const split = (names) => names.split("_");
    const presets = {
      /** English */
      en: new Locale(
        split("January_February_March_April_May_June_July_August_September_October_November_December"),
        null,
        split("Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday"),
        null,
        null,
        7,
        null,
        split("S_M_T_W_T_F_S")
      ),
      /** Russian */
      ru: new Locale(
        split("\u044F\u043D\u0432\u0430\u0440\u044C_\u0444\u0435\u0432\u0440\u0430\u043B\u044C_\u043C\u0430\u0440\u0442_\u0430\u043F\u0440\u0435\u043B\u044C_\u043C\u0430\u0439_\u0438\u044E\u043D\u044C_\u0438\u044E\u043B\u044C_\u0430\u0432\u0433\u0443\u0441\u0442_\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044C_\u043E\u043A\u0442\u044F\u0431\u0440\u044C_\u043D\u043E\u044F\u0431\u0440\u044C_\u0434\u0435\u043A\u0430\u0431\u0440\u044C"),
        split("\u044F\u043D\u0432._\u0444\u0435\u0432\u0440._\u043C\u0430\u0440._\u0430\u043F\u0440._\u043C\u0430\u044F_\u0438\u044E\u043D\u044F_\u0438\u044E\u043B\u044F_\u0430\u0432\u0433._\u0441\u0435\u043D\u0442._\u043E\u043A\u0442._\u043D\u043E\u044F\u0431._\u0434\u0435\u043A."),
        split("\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435_\u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A_\u0432\u0442\u043E\u0440\u043D\u0438\u043A_\u0441\u0440\u0435\u0434\u0430_\u0447\u0435\u0442\u0432\u0435\u0440\u0433_\u043F\u044F\u0442\u043D\u0438\u0446\u0430_\u0441\u0443\u0431\u0431\u043E\u0442\u0430"),
        split("\u0432\u0441_\u043F\u043D_\u0432\u0442_\u0441\u0440_\u0447\u0442_\u043F\u0442_\u0441\u0431"),
        split("\u0432\u0441_\u043F\u043D_\u0432\u0442_\u0441\u0440_\u0447\u0442_\u043F\u0442_\u0441\u0431"),
        1,
        {
          btnCancel: "\u041E\u0442\u043C\u0435\u043D\u0430",
          btnClear: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C",
          headline: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u0430\u0442\u0443",
          startDate: "\u041D\u0430\u0447\u0430\u043B\u043E",
          endDate: "\u041A\u043E\u043D\u0435\u0446"
        }
      ),
      /** Spanish */
      es: new Locale(
        split("enero_febrero_marzo_abril_mayo_junio_julio_agosto_septiembre_octubre_noviembre_diciembre"),
        null,
        split("domingo_lunes_martes_mi\xE9rcoles_jueves_viernes_s\xE1bado"),
        split("dom._lun._mar._mi\xE9._jue._vie._s\xE1b."),
        null,
        1,
        {
          btnCancel: "Cancelar",
          btnClear: "Borrar",
          headline: "Seleccionar fecha",
          startDate: "Inicio",
          endDate: "Fin"
        }
      ),
      /** Turkish */
      tr: new Locale(
        split("Ocak_\u015Eubat_Mart_Nisan_May\u0131s_Haziran_Temmuz_A\u011Fustos_Eyl\xFCl_Ekim_Kas\u0131m_Aral\u0131k"),
        null,
        split("Pazar_Pazartesi_Sal\u0131_\xC7ar\u015Famba_Per\u015Fembe_Cuma_Cumartesi"),
        split("Paz_Pts_Sal_\xC7ar_Per_Cum_Cts"),
        split("Pz_Pt_Sa_\xC7a_Pe_Cu_Ct"),
        1,
        {
          btnOk: "Tamam",
          btnCancel: "\u0130ptal",
          btnClear: "Temizle",
          headline: "Tarih se\xE7in",
          startDate: "Ba\u015Flang\u0131\xE7",
          endDate: "Biti\u015F"
        }
      ),
      /** Persian */
      fa: new Locale(
        split("\u0698\u0627\u0646\u0648\u06CC\u0647_\u0641\u0648\u0631\u06CC\u0647_\u0645\u0627\u0631\u0633_\u0622\u0648\u0631\u06CC\u0644_\u0645\u0647_\u0698\u0648\u0626\u0646_\u0698\u0648\u0626\u06CC\u0647_\u0627\u0648\u062A_\u0633\u067E\u062A\u0627\u0645\u0628\u0631_\u0627\u06A9\u062A\u0628\u0631_\u0646\u0648\u0627\u0645\u0628\u0631_\u062F\u0633\u0627\u0645\u0628\u0631"),
        split("\u0698\u0627\u0646\u0648\u06CC\u0647_\u0641\u0648\u0631\u06CC\u0647_\u0645\u0627\u0631\u0633_\u0622\u0648\u0631\u06CC\u0644_\u0645\u0647_\u0698\u0648\u0626\u0646_\u0698\u0648\u0626\u06CC\u0647_\u0627\u0648\u062A_\u0633\u067E\u062A\u0627\u0645\u0628\u0631_\u0627\u06A9\u062A\u0628\u0631_\u0646\u0648\u0627\u0645\u0628\u0631_\u062F\u0633\u0627\u0645\u0628\u0631"),
        split("\u06CC\u06A9\u200C\u0634\u0646\u0628\u0647_\u062F\u0648\u0634\u0646\u0628\u0647_\u0633\u0647\u200C\u0634\u0646\u0628\u0647_\u0686\u0647\u0627\u0631\u0634\u0646\u0628\u0647_\u067E\u0646\u062C\u200C\u0634\u0646\u0628\u0647_\u062C\u0645\u0639\u0647_\u0634\u0646\u0628\u0647"),
        split("\u06CC\u06A9\u200C\u0634\u0646\u0628\u0647_\u062F\u0648\u0634\u0646\u0628\u0647_\u0633\u0647\u200C\u0634\u0646\u0628\u0647_\u0686\u0647\u0627\u0631\u0634\u0646\u0628\u0647_\u067E\u0646\u062C\u200C\u0634\u0646\u0628\u0647_\u062C\u0645\u0639\u0647_\u0634\u0646\u0628\u0647"),
        split("\u06CC_\u062F_\u0633_\u0686_\u067E_\u062C_\u0634"),
        1,
        {
          btnOk: "\u062A\u0623\u06CC\u06CC\u062F",
          btnCancel: "\u0644\u063A\u0648",
          btnClear: "\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646",
          headline: "\u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0627\u0631\u06CC\u062E",
          startDate: "\u0634\u0631\u0648\u0639",
          endDate: "\u067E\u0627\u06CC\u0627\u0646"
        }
      ),
      /** French */
      fr: new Locale(
        split("janvier_f\xE9vrier_mars_avril_mai_juin_juillet_ao\xFBt_septembre_octobre_novembre_d\xE9cembre"),
        split("janv._f\xE9vr._mars_avr._mai_juin_juil._ao\xFBt_sept._oct._nov._d\xE9c."),
        split("dimanche_lundi_mardi_mercredi_jeudi_vendredi_samedi"),
        split("dim._lun._mar._mer._jeu._ven._sam."),
        split("di_lu_ma_me_je_ve_sa"),
        1,
        {
          btnCancel: "Annuler",
          btnClear: "Effacer",
          headline: "S\xE9lectionner une date",
          startDate: "D\xE9but",
          endDate: "Fin"
        }
      ),
      /** German */
      de: new Locale(
        split("Januar_Februar_M\xE4rz_April_Mai_Juni_Juli_August_September_Oktober_November_Dezember"),
        split("Jan._Feb._M\xE4rz_Apr._Mai_Juni_Juli_Aug._Sep._Okt._Nov._Dez."),
        split("Sonntag_Montag_Dienstag_Mittwoch_Donnerstag_Freitag_Samstag"),
        split("So._Mo._Di._Mi._Do._Fr._Sa."),
        split("So_Mo_Di_Mi_Do_Fr_Sa"),
        1,
        {
          btnCancel: "Abbrechen",
          btnClear: "L\xF6schen",
          headline: "Datum ausw\xE4hlen",
          startDate: "Beginn",
          endDate: "Ende"
        }
      ),
      /** Japanese */
      ja: new Locale(
        split("\u4E00\u6708_\u4E8C\u6708_\u4E09\u6708_\u56DB\u6708_\u4E94\u6708_\u516D\u6708_\u4E03\u6708_\u516B\u6708_\u4E5D\u6708_\u5341\u6708_\u5341\u4E00\u6708_\u5341\u4E8C\u6708"),
        split("1\u6708_2\u6708_3\u6708_4\u6708_5\u6708_6\u6708_7\u6708_8\u6708_9\u6708_10\u6708_11\u6708_12\u6708"),
        split("\u65E5\u66DC\u65E5_\u6708\u66DC\u65E5_\u706B\u66DC\u65E5_\u6C34\u66DC\u65E5_\u6728\u66DC\u65E5_\u91D1\u66DC\u65E5_\u571F\u66DC\u65E5"),
        split("\u65E5\u66DC_\u6708\u66DC_\u706B\u66DC_\u6C34\u66DC_\u6728\u66DC_\u91D1\u66DC_\u571F\u66DC"),
        split("\u65E5_\u6708_\u706B_\u6C34_\u6728_\u91D1_\u571F"),
        7,
        {
          btnCancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
          btnClear: "\u30AF\u30EA\u30A2",
          headline: "\u65E5\u4ED8\u3092\u9078\u629E",
          startDate: "\u958B\u59CB\u65E5",
          endDate: "\u7D42\u4E86\u65E5"
        }
      ),
      /** Portuguese */
      pt: new Locale(
        split("janeiro_fevereiro_mar\xE7o_abril_maio_junho_julho_agosto_setembro_outubro_novembro_dezembro"),
        null,
        split("Domingo_Segunda-feira_Ter\xE7a-feira_Quarta-feira_Quinta-feira_Sexta-feira_S\xE1bado"),
        split("Dom_Seg_Ter_Qua_Qui_Sex_S\xE1b"),
        split("Do_2\xAA_3\xAA_4\xAA_5\xAA_6\xAA_S\xE1"),
        1,
        {
          btnCancel: "Cancelar",
          btnClear: "Limpar",
          headline: "Selecionar data",
          startDate: "In\xEDcio",
          endDate: "Fim"
        }
      ),
      /** Vietnamese */
      vi: new Locale(
        split("th\xE1ng 1_th\xE1ng 2_th\xE1ng 3_th\xE1ng 4_th\xE1ng 5_th\xE1ng 6_th\xE1ng 7_th\xE1ng 8_th\xE1ng 9_th\xE1ng 10_th\xE1ng 11_th\xE1ng 12"),
        split("Thg 01_Thg 02_Thg 03_Thg 04_Thg 05_Thg 06_Thg 07_Thg 08_Thg 09_Thg 10_Thg 11_Thg 12"),
        split("ch\u1EE7 nh\u1EADt_th\u1EE9 hai_th\u1EE9 ba_th\u1EE9 t\u01B0_th\u1EE9 n\u0103m_th\u1EE9 s\xE1u_th\u1EE9 b\u1EA3y"),
        split("CN_T2_T3_T4_T5_T6_T7"),
        split("CN_T2_T3_T4_T5_T6_T7"),
        1,
        {
          btnCancel: "H\u1EE7y",
          btnClear: "X\xF3a",
          headline: "Ch\u1ECDn ng\xE0y",
          startDate: "B\u1EAFt \u0111\u1EA7u",
          endDate: "K\u1EBFt th\xFAc"
        }
      ),
      /** Chinese */
      zh: new Locale(
        split("\u4E00\u6708_\u4E8C\u6708_\u4E09\u6708_\u56DB\u6708_\u4E94\u6708_\u516D\u6708_\u4E03\u6708_\u516B\u6708_\u4E5D\u6708_\u5341\u6708_\u5341\u4E00\u6708_\u5341\u4E8C\u6708"),
        split("1\u6708_2\u6708_3\u6708_4\u6708_5\u6708_6\u6708_7\u6708_8\u6708_9\u6708_10\u6708_11\u6708_12\u6708"),
        split("\u661F\u671F\u65E5_\u661F\u671F\u4E00_\u661F\u671F\u4E8C_\u661F\u671F\u4E09_\u661F\u671F\u56DB_\u661F\u671F\u4E94_\u661F\u671F\u516D"),
        split("\u5468\u65E5_\u5468\u4E00_\u5468\u4E8C_\u5468\u4E09_\u5468\u56DB_\u5468\u4E94_\u5468\u516D"),
        split("\u65E5_\u4E00_\u4E8C_\u4E09_\u56DB_\u4E94_\u516D"),
        1,
        {
          btnOk: "\u786E\u5B9A",
          btnCancel: "\u53D6\u6D88",
          btnClear: "\u6E05\u9664",
          headline: "\u9009\u62E9\u65E5\u671F",
          startDate: "\u5F00\u59CB\u65E5\u671F",
          endDate: "\u7ED3\u675F\u65E5\u671F"
        }
      )
    };
    function getPreset(code) {
      return Object.prototype.hasOwnProperty.call(presets, code) ? presets[code] : void 0;
    }
    function resolveI18n(value) {
      if (typeof value !== "string") return resolveLocale(value);
      const preset = getPreset(value);
      if (!preset) throw new Error(`duDatepicker: unknown locale "${value}".`);
      return preset;
    }
    const i18n = Object.freeze(__spreadValues$2({ Locale }, presets));

    const DATA_KEY = "_duDatepicker";
    const DEFAULT_CLASS = ".duDatepicker-input";
    const ANIM_DURATION = 250;
    const HIDE_DURATION = 200;
    const BUDDHIST_ERA_OFFSET = 543;
    const TYPE_FORMATS = {
      month: { format: "mmmm yyyy", selectedFormat: "mmm yyyy" },
      year: { format: "yyyy", selectedFormat: "yyyy" }
    };
    const WEEKS = 6;
    const DEFAULTS = Object.freeze({
      value: null,
      type: "date",
      format: "mm/dd/yyyy",
      outFormat: null,
      selectedFormat: "D, mmm d",
      theme: "blue",
      darkMode: false,
      auto: false,
      inline: false,
      clearBtn: false,
      cancelBtn: true,
      todayBtn: false,
      buddhistEra: false,
      overlayClose: true,
      minDate: null,
      maxDate: null,
      minYear: null,
      maxYear: null,
      priorYears: 50,
      laterYears: 25,
      disabledDates: [],
      disabledDays: [],
      range: false,
      rangeDelim: "-",
      rangeReselect: "restart",
      maxRange: null,
      fromTarget: null,
      toTarget: null,
      multiple: false,
      events: {
        dateChanged: null,
        onRangeFormat: null,
        ready: null,
        shown: null,
        hidden: null
      },
      i18n: presets.en,
      firstDay: null,
      root: "body"
    });
    const ICONS = {
      prev: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
      next: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
      today: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>',
      dropdown: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="m7 10 5 5 5-5z"/></svg>'
    };

    var __getOwnPropSymbols$2 = Object.getOwnPropertySymbols;
    var __hasOwnProp$2 = Object.prototype.hasOwnProperty;
    var __propIsEnum$2 = Object.prototype.propertyIsEnumerable;
    var __objRest$1 = (source, exclude) => {
      var target = {};
      for (var prop in source)
        if (__hasOwnProp$2.call(source, prop) && exclude.indexOf(prop) < 0)
          target[prop] = source[prop];
      if (source != null && __getOwnPropSymbols$2)
        for (var prop of __getOwnPropSymbols$2(source)) {
          if (exclude.indexOf(prop) < 0 && __propIsEnum$2.call(source, prop))
            target[prop] = source[prop];
        }
      return target;
    };
    function createElem(tag, attributes, text) {
      const el = document.createElement(tag);
      if (attributes) setAttributes(el, attributes);
      if (text !== void 0) el.textContent = String(text);
      return el;
    }
    function createButton(className, text) {
      return createElem("button", { type: "button", class: className }, text);
    }
    function setAttributes(el, attrs) {
      Object.keys(attrs).forEach((name) => {
        const value = attrs[name];
        if (value === null) el.removeAttribute(name);
        else el.setAttribute(name, String(value));
      });
    }
    function toggleClass(el, className, force) {
      if (force) el.classList.add(className);
      else el.classList.remove(className);
    }
    function empty(el) {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    function mergeOptions(...sources) {
      const merged = { events: {} };
      sources.forEach((source) => {
        if (!source) return;
        const _a = source, { events } = _a, rest = __objRest$1(_a, ["events"]);
        Object.keys(rest).forEach((key) => {
          const value = rest[key];
          if (value !== void 0) merged[key] = value;
        });
        if (events) {
          Object.keys(events).forEach((key) => {
            const name = key;
            if (events[name] !== void 0) merged.events[name] = events[name];
          });
        }
      });
      return merged;
    }
    function triggerChange(el, data) {
      el.dispatchEvent(new Event("change", { bubbles: true }));
      const dateChanged = new CustomEvent("datechanged", { bubbles: true, detail: data });
      dateChanged.data = data;
      el.dispatchEvent(dateChanged);
    }
    function isElement(value) {
      return typeof Element !== "undefined" && value instanceof Element;
    }

    const TOKENS = /\[([^\]]*)\]|yyyy|yy|mmmm|mmm|mm|m|DD|D|dd|d/g;
    function startOfDay(date) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }
    function today() {
      return startOfDay(/* @__PURE__ */ new Date());
    }
    function daysInMonth(year, month) {
      return new Date(year, month + 1, 0).getDate();
    }
    function isSameDay(a, b) {
      return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }
    function isValidDate(value) {
      return value instanceof Date && !isNaN(value.getTime());
    }
    function addDays(date, days) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }
    function addMonths(date, months) {
      const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
      return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), daysInMonth(first.getFullYear(), first.getMonth())));
    }
    function daysBetween(from, to) {
      return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 864e5);
    }
    function formatDate(date, format, locale, yearOffset = 0) {
      const day = date.getDate(), month = date.getMonth(), year = date.getFullYear() + yearOffset;
      return format.replace(TOKENS, (token, literal) => {
        if (literal !== void 0) return literal;
        switch (token) {
          case "d":
            return String(day);
          case "dd":
            return pad(day);
          case "D":
            return locale.shortDays[date.getDay()];
          case "DD":
            return locale.days[date.getDay()];
          case "m":
            return String(month + 1);
          case "mm":
            return pad(month + 1);
          case "mmm":
            return locale.shortMonths[month];
          case "mmmm":
            return locale.months[month];
          case "yy":
            return pad(year % 100);
          default:
            return String(year);
        }
      });
    }
    function parseDate(value, format, locale, yearOffset = 0) {
      const parts = [];
      let pattern = "", last = 0;
      format.replace(TOKENS, (token, literal, offset) => {
        pattern += escapeRegExp(format.substring(last, offset));
        pattern += literal !== void 0 ? escapeRegExp(literal) : tokenPattern(token, locale);
        last = offset + token.length;
        if (literal === void 0) parts.push(token);
        return token;
      });
      pattern += escapeRegExp(format.substring(last));
      const match = new RegExp(`^\\s*${pattern}\\s*$`, "i").exec(value);
      if (!match) return null;
      const has = (...tokens) => parts.some((token) => tokens.indexOf(token) >= 0);
      let year = NaN, month = has("mmmm", "mmm", "mm", "m") ? NaN : 1, day = has("dd", "d") ? NaN : 1;
      parts.forEach((token, i) => {
        const text = match[i + 1];
        switch (token) {
          case "yyyy":
            year = Number(text) - yearOffset;
            break;
          case "yy":
            year = expandYear(Number(text), yearOffset) - yearOffset;
            break;
          case "mmmm":
            month = indexOfName(locale.months, text) + 1;
            break;
          case "mmm":
            month = indexOfName(locale.shortMonths, text) + 1;
            break;
          case "mm":
          case "m":
            month = Number(text);
            break;
          case "dd":
          case "d":
            day = Number(text);
            break;
        }
      });
      if (isNaN(year) || isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month - 1))
        return null;
      const date = new Date(year, month - 1, day);
      if (year < 100) date.setFullYear(year);
      return date;
    }
    function splitRange(value, delimiter, parse) {
      if (!delimiter) return null;
      for (let i = value.indexOf(delimiter); i >= 0; i = value.indexOf(delimiter, i + 1)) {
        const from = parse(value.substring(0, i)), to = parse(value.substring(i + delimiter.length));
        if (from && to) return [from, to];
      }
      return null;
    }
    function pad(value) {
      return value < 10 ? `0${value}` : String(value);
    }
    function expandYear(year, yearOffset) {
      const first = 1969 + yearOffset;
      return first + (year - first % 100 + 100) % 100;
    }
    function tokenPattern(token, locale) {
      switch (token) {
        case "yyyy":
          return "(\\d{4})";
        case "yy":
          return "(\\d{2})";
        case "mmmm":
          return namesPattern(locale.months);
        case "mmm":
          return namesPattern(locale.shortMonths);
        case "D":
          return namesPattern(locale.shortDays);
        case "DD":
          return namesPattern(locale.days);
        // `mm` and `dd` also accept a single digit
        default:
          return "(\\d{1,2})";
      }
    }
    function namesPattern(names) {
      return `(${names.slice().sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`;
    }
    function indexOfName(names, name) {
      const lower = name.toLowerCase();
      return names.findIndex((n) => n.toLowerCase() === lower);
    }
    function escapeRegExp(text) {
      return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    var __defProp$1 = Object.defineProperty;
    var __getOwnPropSymbols$1 = Object.getOwnPropertySymbols;
    var __hasOwnProp$1 = Object.prototype.hasOwnProperty;
    var __propIsEnum$1 = Object.prototype.propertyIsEnumerable;
    var __defNormalProp$1 = (obj, key, value) => key in obj ? __defProp$1(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
    var __spreadValues$1 = (a, b) => {
      for (var prop in b || (b = {}))
        if (__hasOwnProp$1.call(b, prop))
          __defNormalProp$1(a, prop, b[prop]);
      if (__getOwnPropSymbols$1)
        for (var prop of __getOwnPropSymbols$1(b)) {
          if (__propIsEnum$1.call(b, prop))
            __defNormalProp$1(a, prop, b[prop]);
        }
      return a;
    };
    const LIMIT_FORMAT = "mm/dd/yyyy";
    const SWIPE_SLOP = 10;
    const SWIPE_VELOCITY = 0.4;
    function dateOf(el) {
      return new Date(Number(el.dataset.year), Number(el.dataset.month), Number(el.dataset.date));
    }
    function earliest(dates) {
      return dates.reduce((a, b) => a === null || b < a ? b : a, null);
    }
    function sortDates(dates) {
      return dates.slice().sort((a, b) => a.getTime() - b.getTime()).filter((d, i, all) => i === 0 || d.getTime() !== all[i - 1].getTime());
    }
    class DatePicker {
      /**
       * Creates a date picker object
       * @param el Input element
       * @param config Date picker configurations
       */
      constructor(el, config) {
        /** `true` while the date picker is shown */
        this.visible = false;
        /** `true` while the calendar slides to another month */
        this.animating = false;
        /** Current view */
        this.viewMode = "calendar";
        /** Minimum date constraint: the `data-mindate` attribute or the `minDate` configuration */
        this.minDate = null;
        /** Maximum date constraint: the `data-maxdate` attribute or the `maxDate` configuration */
        this.maxDate = null;
        /** Committed date (default mode); `null` when the input is empty */
        this.date = null;
        /** Committed start date (range mode) */
        this.dateFrom = null;
        /** Committed end date (range mode) */
        this.dateTo = null;
        /** Committed dates (multiple mode), in ascending order */
        this.dates = [];
        /** Start date selected in the UI (range mode) */
        this.rangeFrom = null;
        /** End date selected in the UI (range mode) */
        this.rangeTo = null;
        /** Dates selected in the UI (multiple mode) */
        this.selectedDates = [];
        /** Date picker elements */
        this.datepicker = {
          container: createElem("div", { class: "dcalendarpicker" }),
          wrapper: createElem("div", { class: "dudp__wrapper", tabindex: -1, role: "dialog" }),
          header: {
            wrapper: createElem("section", { class: "dudp__calendar-header" }),
            headline: createElem("span", { class: "dudp__headline" }),
            selectedDate: createButton("dcp_sel-date")
          },
          calendarHolder: {
            wrapper: createElem("section", { class: "dudp__cal-container" }),
            nav: createElem("div", { class: "dudp__nav" }),
            btnView: createButton("dudp__btn-view"),
            viewLabel: createElem("span", { class: "dudp__view-label", "aria-live": "polite" }),
            btnToday: createButton("dudp__btn-today"),
            btnPrev: createButton("dudp__btn-cal-prev"),
            btnNext: createButton("dudp__btn-cal-next"),
            views: createElem("div", { class: "dudp__views" }),
            calendarViews: createElem("div", { class: "dudp__calendar-views" }),
            monthsView: createElem("div", { class: "dudp__months-view dp__hidden" }),
            yearsView: createElem("div", { class: "dudp__years-view dp__hidden" }),
            buttons: {
              wrapper: createElem("div", { class: "dudp__buttons" }),
              btnClear: createButton("dudp__button clear"),
              btnCancel: createButton("dudp__button cancel"),
              btnOk: createButton("dudp__button ok")
            }
          }
        };
        this.limits = { min: null, max: null };
        this.disabledRanges = [];
        this.disabledWeekdays = [];
        /** Date that holds the keyboard focus in the calendar (roving tabindex) */
        this.focusDate = null;
        this.viewTimers = [];
        /** System color scheme query, watched while dark mode is `'auto'` */
        this.darkQuery = null;
        this.onSchemeChange = (e) => {
          toggleClass(this.datepicker.wrapper, "dudp--dark", e.matches);
        };
        this.onInputClick = (e) => {
          this.open(e.currentTarget);
        };
        this.onInputKeydown = (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          this.open(e.currentTarget);
        };
        /** Inline mode: closes when the user presses outside the date picker and its inputs */
        this.onDocumentPointerDown = (e) => {
          const target = e.target;
          if (!this.datepicker.wrapper.contains(target) && !this.inputs().some((el) => el.contains(target))) this.close(false);
        };
        if (config.multiple && config.format.indexOf(",") >= 0)
          throw new Error("For multiple dates mode, comma (,) should not be used in the format configuration.");
        if (config.range && config.type !== "date")
          throw new Error(`Range mode is not available with type "${config.type}".`);
        this.input = el;
        this.config = config;
        this.dict = __spreadValues$1(__spreadValues$1({}, DICT_DEFAULTS), config.i18n.dict);
        this.fromEl = config.range ? this.resolveInput(config.fromTarget) : null;
        this.toEl = config.range ? this.resolveInput(config.toTarget) : null;
        this.opener = el;
        this.root = this.resolveRoot(config.root);
        this.wasHidden = el.hidden;
        this.wasReadOnly = this.inputs().map((input) => input.readOnly);
        this.inputs().forEach((input) => {
          input.readOnly = true;
        });
        if (this.fromEl || this.toEl) el.hidden = true;
        this.updateConstraints();
        this.selected = this.defaultDate();
        this.viewYear = this.selected.getFullYear();
        this.viewMonth = this.selected.getMonth();
        this.setup();
        const initial = el.value !== "" ? el.value : config.value;
        if (initial !== null && initial !== void 0 && initial !== "") this.applyValue(initial, false, true);
        this.inputs().forEach((input) => {
          input.addEventListener("click", this.onInputClick);
          input.addEventListener("keydown", this.onInputKeydown);
        });
        this.resetSelection();
        this.render();
        if (config.type !== "date") this.switchView(this.baseView(), false);
        this.emit("ready");
      }
      /**
       * Sets the value of the date picker
       * @param value In default mode a date (string in `format` or `Date`); in range mode two dates joined with `rangeDelim`
       * or a `[from, to]` pair; in multiple mode a comma-separated string or an array of dates. An empty string or `null` clears the value
       * @param triggerEvt `false` to set the value without triggering change events
       */
      setValue(value, triggerEvt = true) {
        if (value === void 0) throw new Error("Expecting a value.");
        this.updateConstraints();
        this.applyValue(value, triggerEvt, false);
      }
      /**
       * Returns the date formatted with the given format
       * @param date Date
       * @param format Date format; defaults to the `format` configuration
       */
      formatDate(date, format = this.config.format) {
        return formatDate(date, format, this.config.i18n, this.yearOffset());
      }
      /**
       * Parses a date string
       * @param value Date string
       * @param format Date format of the string; defaults to the `format` configuration
       * @returns The date, or `null` if the string isn't a valid date in the format
       */
      parseDate(value, format = this.config.format) {
        return parseDate(value, format, this.config.i18n, this.yearOffset());
      }
      /**
       * Formats a date range for display; uses the `onRangeFormat` callback if set
       * @param from Start date
       * @param to End date
       */
      formatRange(from, to) {
        const onRangeFormat = this.config.events.onRangeFormat;
        if (onRangeFormat) return onRangeFormat.call(this, from, to, this);
        return isSameDay(from, to) ? this.formatDate(from) : this.formatDate(from) + this.config.rangeDelim + this.formatDate(to);
      }
      /**
       * Sets the minimum selectable date
       * @param date Minimum date (string in `format`, `Date` or `'today'`), or `null` to remove
       */
      setMinDate(date) {
        this.config.minDate = date;
        this.refresh();
      }
      /**
       * Sets the maximum selectable date
       * @param date Maximum date (string in `format`, `Date` or `'today'`), or `null` to remove
       */
      setMaxDate(date) {
        this.config.maxDate = date;
        this.refresh();
      }
      /**
       * Sets the minimum selectable year
       * @param year Minimum year, or `null` to remove
       */
      setMinYear(year) {
        this.config.minYear = year;
        this.refresh();
      }
      /**
       * Sets the maximum selectable year
       * @param year Maximum year, or `null` to remove
       */
      setMaxYear(year) {
        this.config.maxYear = year;
        this.refresh();
      }
      /**
       * Sets the number of years before the year in view listed in the years view
       * @param years Number of years
       */
      setPriorYears(years) {
        this.config.priorYears = years;
        this.refresh();
      }
      /**
       * Sets the number of years after the year in view listed in the years view
       * @param years Number of years
       */
      setLaterYears(years) {
        this.config.laterYears = years;
        this.refresh();
      }
      /**
       * Sets the theme
       * @param theme Theme name
       */
      setTheme(theme) {
        this.config.theme = theme;
        this.applyTheme();
      }
      /**
       * Sets dark mode
       * @param mode `true` for the dark variant of the theme, `false` for the light one, `'auto'` to follow the system setting
       */
      setDarkMode(mode) {
        this.config.darkMode = mode;
        this.applyTheme();
      }
      /**
       * Sets the disabled dates
       * @param dates Dates and date ranges (`from-to`), in `format`
       */
      setDisabled(dates) {
        this.config.disabledDates = dates || [];
        this.refresh();
      }
      /**
       * Sets the disabled days of the week
       * @param days Day names (i.e. `Monday`, `Mon`, `Mo`)
       */
      setDisabledDays(days) {
        this.config.disabledDays = days || [];
        this.refresh();
      }
      /**
       * Sets the maximum number of days a range can span (range mode)
       * @param days Number of days, both ends included, or `null` for no limit
       */
      setMaxRange(days) {
        this.config.maxRange = days;
        this.refresh();
      }
      /**
       * Sets the locale; the input value is formatted again with it
       * @param i18n Preset name (i.e. `'ru'`) or locale data
       */
      setI18n(i18n) {
        const config = this.config;
        config.i18n = resolveI18n(i18n);
        this.dict = __spreadValues$1(__spreadValues$1({}, DICT_DEFAULTS), config.i18n.dict);
        this.updateConstraints();
        if (config.range) {
          if (this.dateFrom && this.dateTo) this.applyRange([this.dateFrom, this.dateTo]);
        } else if (config.multiple) {
          if (this.dates.length) this.applyMultiple(this.dates);
        } else if (this.date) {
          this.applySingle(this.date);
        }
        this.render();
        if (this.viewMode !== "calendar") this.renderView(this.viewMode);
      }
      /**
       * Shows the date picker
       */
      show() {
        this.open(this.input.hidden ? this.fromEl || this.toEl || this.input : this.input);
      }
      /**
       * Hides the date picker
       */
      hide() {
        const active = document.activeElement;
        this.close(!active || active === document.body || this.datepicker.wrapper.contains(active));
      }
      /**
       * Removes the date picker and restores the input element(s)
       */
      destroy() {
        var _a;
        clearTimeout(this.moveTimer);
        clearTimeout(this.hideTimer);
        this.viewTimers.forEach((timer) => clearTimeout(timer));
        if (this.visible) document.body.removeAttribute("datepicker-display");
        document.removeEventListener("pointerdown", this.onDocumentPointerDown, true);
        (_a = this.darkQuery) == null ? void 0 : _a.removeEventListener("change", this.onSchemeChange);
        this.darkQuery = null;
        this.inputs().forEach((input, i) => {
          input.readOnly = this.wasReadOnly[i];
          input.removeEventListener("click", this.onInputClick);
          input.removeEventListener("keydown", this.onInputKeydown);
        });
        this.input.hidden = this.wasHidden;
        this.datepicker.container.remove();
        this.visible = false;
        delete this.input[DATA_KEY];
      }
      /**
       * Builds the date picker elements
       */
      setup() {
        const picker = this.datepicker, config = this.config, { header, calendarHolder: holder } = picker, { buttons } = holder, single = !config.range && !config.multiple;
        if (!config.inline) {
          header.wrapper.append(header.headline, header.selectedDate);
          picker.wrapper.appendChild(header.wrapper);
          picker.wrapper.setAttribute("aria-modal", "true");
          header.selectedDate.addEventListener("click", () => this.goToSelection());
        }
        const caret = createElem("span", { class: "dudp__view-caret" });
        caret.innerHTML = ICONS.dropdown;
        holder.btnView.append(holder.viewLabel, caret);
        holder.btnToday.innerHTML = ICONS.today;
        holder.btnPrev.innerHTML = ICONS.prev;
        holder.btnNext.innerHTML = ICONS.next;
        holder.nav.append(holder.btnView);
        if (config.todayBtn) holder.nav.appendChild(holder.btnToday);
        holder.nav.append(holder.btnPrev, holder.btnNext);
        holder.btnView.disabled = config.type === "year";
        holder.views.append(holder.calendarViews, holder.monthsView, holder.yearsView);
        toggleClass(holder.views, "dudp__views--periods", config.type !== "date");
        if (config.clearBtn) buttons.wrapper.appendChild(buttons.btnClear);
        if (config.cancelBtn) buttons.wrapper.appendChild(buttons.btnCancel);
        if (!config.auto || !single) buttons.wrapper.appendChild(buttons.btnOk);
        holder.wrapper.append(holder.nav, holder.views);
        if (buttons.wrapper.childElementCount) holder.wrapper.appendChild(buttons.wrapper);
        picker.wrapper.appendChild(holder.wrapper);
        picker.container.appendChild(picker.wrapper);
        if (config.inline) picker.container.setAttribute("inline", "true");
        this.applyTexts();
        this.applyTheme();
        this.root.appendChild(picker.container);
        picker.wrapper.addEventListener("keydown", (e) => this.onKeydown(e));
        if (config.inline) {
          picker.wrapper.addEventListener("focusout", (e) => {
            const next = e.relatedTarget;
            if (next && !picker.wrapper.contains(next) && !this.inputs().some((el) => el.contains(next))) this.close(false);
          });
        } else if (config.overlayClose) {
          picker.container.addEventListener("click", (e) => {
            if (e.target === picker.container) this.hide();
          });
        }
        holder.btnView.addEventListener("click", () => {
          const base = this.baseView();
          this.switchView(this.viewMode === base ? "years" : base);
        });
        holder.btnToday.addEventListener("click", () => this.navigateTo(this.defaultDate()));
        holder.btnPrev.addEventListener("click", () => this.move("prev"));
        holder.btnNext.addEventListener("click", () => this.move("next"));
        holder.calendarViews.addEventListener("click", (e) => {
          const el = e.target.closest("button.dudp__date");
          if (el) this.onDateClick(el);
        });
        if (config.range) {
          holder.calendarViews.addEventListener("mouseover", (e) => {
            const el = e.target.closest("button.dudp__date");
            if (el) this.previewRange(dateOf(el));
          });
          holder.calendarViews.addEventListener("mouseleave", () => this.previewRange(null));
        }
        holder.monthsView.addEventListener("click", (e) => {
          const el = e.target.closest("button.dudp__month");
          if (!el || el.disabled) return;
          const month = Number(el.dataset.month);
          if (config.type === "month") return this.select(new Date(this.viewYear, month, 1));
          this.viewMonth = month;
          this.focusDate = null;
          this.renderCalendars();
          this.switchView("calendar");
        });
        holder.yearsView.addEventListener("click", (e) => {
          const el = e.target.closest("button.dudp__year");
          if (!el) return;
          const year = Number(el.dataset.year);
          if (config.type === "year") return this.select(new Date(year, 0, 1));
          this.viewYear = year;
          this.clampView();
          this.switchView("months");
        });
        buttons.btnOk.addEventListener("click", () => this.commit());
        buttons.btnCancel.addEventListener("click", () => this.close(true));
        buttons.btnClear.addEventListener("click", () => {
          if (!this.isInputDisabled()) this.setValue("");
          this.close(true);
        });
        this.bindSwipe();
      }
      /**
       * Sets the texts of the current locale on the elements
       */
      applyTexts() {
        const { header, calendarHolder: { buttons, btnToday } } = this.datepicker, type = this.config.type, headline = type === "month" ? this.dict.headlineMonth : type === "year" ? this.dict.headlineYear : this.dict.headline;
        header.headline.textContent = headline;
        this.datepicker.wrapper.setAttribute("aria-label", headline);
        setAttributes(btnToday, { "aria-label": this.dict.btnToday, title: this.dict.btnToday });
        buttons.btnOk.textContent = this.dict.btnOk;
        buttons.btnCancel.textContent = this.dict.btnCancel;
        buttons.btnClear.textContent = this.dict.btnClear;
      }
      /**
       * Applies the theme and dark mode; with `'auto'`, follows the system color scheme as it changes.
       * `data-theme` and `data-dark-mode` take precedence over the configuration
       */
      applyTheme() {
        var _a, _b;
        const wrapper = this.datepicker.wrapper, attr = this.input.dataset.darkMode, mode = attr === void 0 ? this.config.darkMode : attr === "auto" ? "auto" : attr !== "false";
        wrapper.dataset.theme = this.input.dataset.theme || this.config.theme;
        if (mode !== "auto") {
          (_a = this.darkQuery) == null ? void 0 : _a.removeEventListener("change", this.onSchemeChange);
          this.darkQuery = null;
          return toggleClass(wrapper, "dudp--dark", mode);
        }
        if (!this.darkQuery && typeof window.matchMedia === "function") {
          this.darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
          this.darkQuery.addEventListener("change", this.onSchemeChange);
        }
        toggleClass(wrapper, "dudp--dark", !!((_b = this.darkQuery) == null ? void 0 : _b.matches));
      }
      /**
       * Opens the date picker
       * @param opener Input that opens it, used to position an inline date picker and to give the focus back
       */
      open(opener) {
        if (this.visible || this.isInputDisabled()) return;
        const picker = this.datepicker;
        clearTimeout(this.hideTimer);
        this.opener = opener;
        this.updateConstraints();
        this.applyTheme();
        this.resetSelection();
        this.switchView(this.baseView(), false);
        this.render();
        document.body.setAttribute("datepicker-display", "on");
        picker.container.classList.remove("dp__closing");
        picker.container.classList.add("dp__open");
        if (this.config.inline) {
          this.position();
          document.addEventListener("pointerdown", this.onDocumentPointerDown, true);
        }
        this.visible = true;
        this.focusActiveDate();
        this.emit("shown");
      }
      /**
       * Closes the date picker
       * @param restoreFocus `true` to give the focus back to the input that opened it
       */
      close(restoreFocus) {
        if (!this.visible) return;
        const container = this.datepicker.container;
        this.visible = false;
        container.classList.add("dp__closing");
        document.removeEventListener("pointerdown", this.onDocumentPointerDown, true);
        document.body.removeAttribute("datepicker-display");
        if (restoreFocus) this.opener.focus();
        clearTimeout(this.hideTimer);
        this.hideTimer = setTimeout(() => {
          this.switchView(this.baseView(), false);
          container.classList.remove("dp__closing", "dp__open");
          this.emit("hidden");
        }, HIDE_DURATION);
      }
      /**
       * Positions an inline date picker below the input, or above it if it doesn't fit below
       */
      position() {
        const container = this.datepicker.container, wrapper = this.datepicker.wrapper, rect = this.opener.getBoundingClientRect(), height = wrapper.offsetHeight, width = wrapper.offsetWidth, viewHeight = window.innerHeight, viewWidth = document.documentElement.clientWidth || window.innerWidth, below = rect.bottom + height <= viewHeight || rect.top < height, style = {};
        if (below) style.top = `${rect.bottom}px`;
        else style.bottom = `${viewHeight - rect.top}px`;
        if (rect.left + width <= viewWidth) style.left = `${Math.max(rect.left, 0)}px`;
        else style.right = `${Math.max(viewWidth - rect.right, 0)}px`;
        container.removeAttribute("style");
        Object.keys(style).forEach((key) => container.style.setProperty(key, style[key]));
      }
      /**
       * Commits the date(s) selected in the UI (OK button, or a date click in `auto` mode)
       */
      commit() {
        if (this.isInputDisabled()) return this.close(true);
        if (this.config.range) {
          const { rangeFrom: from, rangeTo: to } = this;
          if (!from || !to || this.rangeHasDisabled(from, to) || this.exceedsMaxRange(from, to)) return;
          this.setValue([from, to]);
        } else if (this.config.multiple) {
          this.setValue(this.selectedDates);
        } else {
          if (this.isDisabled(this.selected)) return;
          this.setValue(this.selected);
        }
        this.close(true);
      }
      /**
       * Parses a value and applies it to the input
       * @param value Value
       * @param triggerEvt `true` to trigger change events
       * @param lenient `true` to ignore a value that can't be parsed (initial value) instead of throwing
       */
      applyValue(value, triggerEvt, lenient) {
        var _a;
        const config = this.config;
        let data;
        if (config.range) {
          const range = this.parseRangeValue(value);
          if (range === void 0) {
            if (lenient) return;
            throw new Error(`Invalid date range value: ${String(value)}`);
          }
          data = this.applyRange(range);
        } else if (config.multiple) {
          const dates = this.parseMultipleValue(value);
          if (dates === void 0) {
            if (lenient) return;
            throw new Error(`Invalid date value: ${String(value)}`);
          }
          data = this.applyMultiple(dates);
        } else {
          const date = this.parseSingleValue(value);
          if (date === void 0) {
            if (lenient) return;
            throw new Error(`Invalid date value: ${String(value)}`);
          }
          data = this.applySingle(date);
        }
        if (triggerEvt) {
          triggerChange(this.input, data);
          (_a = config.events.dateChanged) == null ? void 0 : _a.call(this, data, this);
        }
      }
      /**
       * Sets the committed date and the input value (default mode)
       * @param date Date, or `null` to clear
       */
      applySingle(value) {
        const date = value && this.normalize(value);
        if (date) this.assertSelectable([date]);
        const formatted = date ? this.formatDate(date) : "";
        this.date = date;
        this.input.value = formatted;
        this.input.setAttribute("value", formatted);
        return { _date: date, date: date ? this.formatDate(date, this.outFormat()) : null };
      }
      /**
       * Sets the committed range and the value of the input(s) (range mode)
       * @param range Start and end dates, or `null` to clear
       */
      applyRange(range) {
        if (range) this.assertSelectable(range);
        const [from, to] = range || [null, null], outFormat = this.outFormat(), display = from && to ? this.formatRange(from, to) : "", outFrom = from ? this.formatDate(from, outFormat) : "", outTo = to ? this.formatDate(to, outFormat) : "";
        this.dateFrom = from;
        this.dateTo = to;
        this.input.value = display;
        setAttributes(this.input, { value: display, "data-range-from": outFrom, "data-range-to": outTo });
        const target = (el, date, out) => {
          if (!el) return;
          const formatted = date ? this.formatDate(date) : "";
          el.value = formatted;
          setAttributes(el, { value: formatted, "data-value": out });
        };
        target(this.fromEl, from, outFrom);
        target(this.toEl, to, outTo);
        return { _dateFrom: from, dateFrom: from ? outFrom : null, _dateTo: to, dateTo: to ? outTo : null, value: display };
      }
      /**
       * Sets the committed dates and the input value (multiple mode)
       * @param dates Dates; empty to clear
       */
      applyMultiple(dates) {
        const sorted = sortDates(dates.map((d) => this.normalize(d))), outFormat = this.outFormat();
        this.assertSelectable(sorted);
        const value = sorted.map((d) => this.formatDate(d)).join(",");
        this.dates = sorted;
        this.input.value = value;
        this.input.setAttribute("value", value);
        return { _dates: sorted.slice(), dates: sorted.map((d) => this.formatDate(d, outFormat)) };
      }
      /**
       * Parses a default mode value
       * @returns The date, `null` for an empty value, or `undefined` if invalid
       */
      parseSingleValue(value) {
        if (value === null || value === "") return null;
        return this.toDate(value) || void 0;
      }
      /**
       * Parses a range mode value; a single date is taken as a one-day range
       * @returns The start and end dates, `null` for an empty value, or `undefined` if invalid
       */
      parseRangeValue(value) {
        if (value === null || value === "" || Array.isArray(value) && value.length === 0) return null;
        let range = null;
        if (Array.isArray(value)) {
          const from = this.toDate(value[0]), to = this.toDate(value.length > 1 ? value[1] : value[0]);
          if (from && to) range = [from, to];
        } else if (typeof value === "string") {
          range = splitRange(value, this.config.rangeDelim, (v) => this.toDate(v));
          const date = range ? null : this.toDate(value);
          if (date) range = [date, date];
        } else {
          const date = this.toDate(value);
          if (date) range = [date, date];
        }
        if (!range) return void 0;
        return range[0] > range[1] ? [range[1], range[0]] : range;
      }
      /**
       * Parses a multiple mode value
       * @returns The dates (empty for an empty value), or `undefined` if invalid
       */
      parseMultipleValue(value) {
        if (value === null || value === "") return [];
        const items = Array.isArray(value) ? value : typeof value === "string" ? value.split(",").map((v) => v.trim()).filter((v) => v !== "") : [value];
        const dates = items.map((v) => this.toDate(v));
        return dates.every(isValidDate) ? dates : void 0;
      }
      /**
       * Converts a `Date` or a string in `format` to a date at midnight
       * @returns The date, or `null` if invalid
       */
      toDate(value) {
        if (isValidDate(value)) return startOfDay(value);
        if (typeof value === "string") return this.parseDate(value.trim());
        return null;
      }
      /**
       * Converts a date limit to a date: `'today'`, a `Date`, a string in `format` or, as in v2, in `mm/dd/yyyy`
       * or any format `Date` can parse
       */
      toLimit(value) {
        if (value === null || value === void 0 || value === "") return null;
        if (value === "today") return today();
        const date = this.toDate(value);
        if (date || typeof value !== "string") return date;
        const fallback = this.parseDate(value, LIMIT_FORMAT) || new Date(value);
        return isValidDate(fallback) ? startOfDay(fallback) : null;
      }
      /**
       * Throws if any of the dates is beyond the selectable dates
       * @param dates Dates
       */
      assertSelectable(dates) {
        const invalid = dates.find((d) => this.isBeyondLimits(d));
        if (invalid) {
          throw new Error(`"${this.formatDate(invalid)}" is beyond the selectable date(s). Kindly check minDate, maxDate, minYear or maxYear configurations.`);
        }
      }
      /**
       * Resolves the date limits, disabled dates and disabled days from the configuration and the input's data attributes
       */
      updateConstraints() {
        const config = this.config, locale = config.i18n;
        this.minDate = this.input.dataset.mindate || config.minDate || null;
        this.maxDate = this.input.dataset.maxdate || config.maxDate || null;
        let min = this.toLimit(this.minDate), max = this.toLimit(this.maxDate);
        if (typeof config.minYear === "number") {
          const first = new Date(config.minYear, 0, 1);
          if (!min || first > min) min = first;
        }
        if (typeof config.maxYear === "number") {
          const last = new Date(config.maxYear, 11, 31);
          if (!max || last < max) max = last;
        }
        this.limits = { min, max };
        this.disabledRanges = [];
        (config.disabledDates || []).forEach((item) => {
          const date = this.toDate(item);
          const range = date ? [date, date] : typeof item !== "string" ? null : splitRange(item, "-", (v) => this.toDate(v)) || splitRange(item, config.rangeDelim, (v) => this.toDate(v));
          if (range) this.disabledRanges.push(range[0] <= range[1] ? range : [range[1], range[0]]);
        });
        const disabledDays = (config.disabledDays || []).map((d) => d.toLowerCase());
        this.disabledWeekdays = locale.days.map((_, i) => [locale.days[i], locale.shortDays[i], locale.shorterDays[i]].some((name) => name !== void 0 && disabledDays.indexOf(name.toLowerCase()) >= 0));
      }
      /**
       * Applies constraint changes made by a setter, re-rendering if shown
       */
      refresh() {
        this.updateConstraints();
        if (this.visible) {
          this.clampView();
          this.render();
          if (this.viewMode !== "calendar") this.renderView(this.viewMode);
        }
      }
      /**
       * `true` if the date is outside the selectable dates (`minDate`, `maxDate`, `minYear`, `maxYear`).
       * A month or year picker compares the whole month or year: it is beyond the limits only if none of its days is within them
       * @param date Date
       */
      isBeyondLimits(date) {
        const { min, max } = this.limits, type = this.config.type, first = type === "date" ? date : this.normalize(date), last = type === "month" ? new Date(first.getFullYear(), first.getMonth() + 1, 0) : type === "year" ? new Date(first.getFullYear(), 11, 31) : date;
        return min !== null && last < min || max !== null && first > max;
      }
      /**
       * `true` if the date can't be selected. Disabled dates and days only apply to the date picker
       * @param date Date
       */
      isDisabled(date) {
        if (this.config.type !== "date") return this.isBeyondLimits(date);
        return this.isBeyondLimits(date) || !!this.disabledWeekdays[date.getDay()] || this.disabledRanges.some(([from, to]) => date >= from && date <= to);
      }
      /**
       * `true` if the range spans more days than `maxRange`
       * @param from Start date
       * @param to End date
       */
      exceedsMaxRange(from, to) {
        const max = this.config.maxRange;
        return typeof max === "number" && max > 0 && Math.abs(daysBetween(from, to)) >= max;
      }
      /**
       * `true` if the date is too far from the start of the range to be its end (`maxRange`), while the end is being chosen
       * @param date Date
       */
      isOutOfRange(date) {
        return this.config.range && !!this.rangeFrom && !this.rangeTo && this.exceedsMaxRange(this.rangeFrom, date);
      }
      /**
       * `true` if the date can't be clicked: disabled, or too far from the start of the range
       * @param date Date
       */
      isUnavailable(date) {
        return this.isDisabled(date) || this.isOutOfRange(date);
      }
      /**
       * `true` if a date between the given dates (inclusive) is disabled
       */
      rangeHasDisabled(from, to) {
        for (let date = from; date <= to; date = addDays(date, 1)) {
          if (this.isDisabled(date)) return true;
        }
        return false;
      }
      /**
       * Returns today's date (its month or year in a month or year picker), moved within the selectable dates if needed
       */
      defaultDate() {
        const date = today(), { min, max } = this.limits;
        if (min && date < min) return this.normalize(min);
        if (max && date > max) return this.normalize(max);
        return this.normalize(date);
      }
      /**
       * Returns the date a month or year picker stores for a date: the first of its month, or January 1 of its year
       * @param date Date
       */
      normalize(date) {
        switch (this.config.type) {
          case "month":
            return new Date(date.getFullYear(), date.getMonth(), 1);
          case "year":
            return new Date(date.getFullYear(), 0, 1);
          default:
            return date;
        }
      }
      /** Returns the view the date picker opens on: the calendar, or the months or years view of a month or year picker */
      baseView() {
        switch (this.config.type) {
          case "month":
            return "months";
          case "year":
            return "years";
          default:
            return "calendar";
        }
      }
      /** Returns the years added to the displayed year: 543 in the Buddhist Era */
      yearOffset() {
        return this.config.buddhistEra ? BUDDHIST_ERA_OFFSET : 0;
      }
      /**
       * Returns a year as displayed
       * @param year Gregorian year
       */
      displayYear(year) {
        return year + this.yearOffset();
      }
      /**
       * Returns the date the calendar opens on and the header jumps to: the (first) selected date, or the default date
       */
      anchorDate() {
        if (this.config.range) return this.rangeFrom || this.defaultDate();
        if (this.config.multiple) return earliest(this.selectedDates) || this.defaultDate();
        return this.selected;
      }
      /**
       * Resets the UI selection to the committed value, and the view to its month
       */
      resetSelection() {
        if (this.config.range) {
          this.rangeFrom = this.dateFrom;
          this.rangeTo = this.dateTo;
        } else if (this.config.multiple) {
          this.selectedDates = this.dates.slice();
        } else {
          this.selected = this.date || this.defaultDate();
        }
        const anchor = this.anchorDate();
        this.viewYear = anchor.getFullYear();
        this.viewMonth = anchor.getMonth();
        this.focusDate = anchor;
      }
      /**
       * Shows the month of the selected date (header click)
       */
      goToSelection() {
        this.navigateTo(this.anchorDate());
      }
      /**
       * Shows a date in the view the date picker opens on (calendar, months or years), without selecting it;
       * the calendar slides to an adjacent month
       * @param date Date to show
       */
      navigateTo(date) {
        const base = this.baseView(), inView = this.viewMode === base;
        this.focusDate = date;
        if (base === "calendar") {
          const monthDiff = (date.getFullYear() - this.viewYear) * 12 + date.getMonth() - this.viewMonth;
          if (inView && monthDiff === 0) return this.refreshDates();
          if (inView && Math.abs(monthDiff) === 1 && this.move(monthDiff > 0 ? "next" : "prev")) return;
          this.viewYear = date.getFullYear();
          this.viewMonth = date.getMonth();
          this.renderCalendars();
          if (!inView) this.switchView("calendar");
          return;
        }
        this.viewYear = date.getFullYear();
        this.viewMonth = date.getMonth();
        if (!inView) return this.switchView(base);
        this.renderView(base);
        if (base === "years") this.scrollToYear();
      }
      /**
       * Moves the month in view within the selectable dates
       */
      clampView() {
        const { min, max } = this.limits, first = new Date(this.viewYear, this.viewMonth, 1), last = new Date(this.viewYear, this.viewMonth + 1, 0), target = min && last < min ? min : max && first > max ? max : null;
        if (target) {
          this.viewYear = target.getFullYear();
          this.viewMonth = target.getMonth();
        }
      }
      /**
       * Renders the header, navigation and calendars (the months or years view of a month or year picker)
       */
      render() {
        this.applyTexts();
        this.updateHeader();
        if (this.config.type === "date") this.renderCalendars();
        else this.renderView(this.baseView());
      }
      /**
       * Renders the calendars of the previous, current and next months
       */
      renderCalendars() {
        const views = this.datepicker.calendarHolder.calendarViews;
        clearTimeout(this.moveTimer);
        this.animating = false;
        empty(views);
        [-1, 0, 1].forEach((offset) => {
          const month = new Date(this.viewYear, this.viewMonth + offset, 1);
          views.appendChild(this.buildCalendar(month.getFullYear(), month.getMonth()));
        });
        this.updateNav();
        this.refreshDates();
      }
      /**
       * Builds the calendar of a month; days of the adjacent months are left blank
       * @param year Year
       * @param month Month (0 - 11)
       */
      buildCalendar(year, month) {
        const locale = this.config.i18n, names = locale.narrowDays || locale.shorterDays, firstDay = this.firstDayIndex(), calendar = createElem("div", { class: "dudp__calendar", "data-year": year, "data-month": month }), weekdays = createElem("div", { class: "dudp__weekdays", "aria-hidden": "true" }), datesHolder = createElem("div", { class: "dudp__dates-holder" }), offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7, count = daysInMonth(year, month);
        for (let i = 0; i < 7; i++) {
          const day = (firstDay + i) % 7;
          weekdays.appendChild(createElem("span", { title: locale.days[day] }, names[day]));
        }
        for (let week = 0; week < WEEKS; week++) {
          const weekEl = createElem("div", { class: "dudp__cal-week" });
          for (let i = 0; i < 7; i++) {
            const day = week * 7 + i - offset + 1;
            if (day < 1 || day > count) {
              weekEl.appendChild(createElem("span", { class: `dudp__date ${day < 1 ? "dudp__pm" : "dudp__nm"}`, "aria-hidden": "true" }));
              continue;
            }
            const date = new Date(year, month, day), el = createButton("dudp__date", String(day));
            setAttributes(el, {
              "data-date": day,
              "data-month": month,
              "data-year": year,
              "aria-label": this.formatDate(date, "DD, mmmm d, yyyy"),
              tabindex: -1
            });
            weekEl.appendChild(el);
          }
          datesHolder.appendChild(weekEl);
        }
        calendar.append(weekdays, datesHolder);
        return calendar;
      }
      /**
       * Updates the state classes of the dates and which one is reachable with Tab
       */
      refreshDates() {
        const config = this.config, now = today(), { rangeFrom: from, rangeTo: to } = this, band = config.range && !!from && !!to && !isSameDay(from, to), views = this.datepicker.calendarHolder.calendarViews;
        views.querySelectorAll("button.dudp__date").forEach((el) => {
          const date = dateOf(el), disabled = this.isUnavailable(date), selected = config.range ? false : config.multiple ? this.selectedDates.some((d) => isSameDay(d, date)) : isSameDay(this.selected, date), isFrom = config.range && isSameDay(from, date), isTo = config.range && isSameDay(to, date), isToday = isSameDay(now, date);
          toggleClass(el, "disabled", disabled);
          toggleClass(el, "current", isToday);
          toggleClass(el, "selected", selected);
          toggleClass(el, "range-from", isFrom);
          toggleClass(el, "range-to", isTo);
          toggleClass(el, "range-has-end", isFrom && band);
          toggleClass(el, "range-has-start", isTo && band);
          toggleClass(el, "in-range", !!(config.range && from && to && date > from && date < to));
          el.classList.remove("range-from-preview", "range-to-preview", "in-range-preview");
          setAttributes(el, {
            "aria-disabled": disabled ? "true" : null,
            "aria-pressed": selected || isFrom || isTo ? "true" : "false",
            "aria-current": isToday ? "date" : null
          });
        });
        Array.from(views.children).forEach((calendar, i) => {
          setAttributes(calendar, { "aria-hidden": i === 1 ? null : "true", inert: i === 1 ? null : "" });
        });
        const active = this.activeDateButton();
        views.querySelectorAll("button.dudp__date").forEach((el) => {
          el.tabIndex = el === active ? 0 : -1;
        });
      }
      /**
       * Returns the date button that takes the keyboard focus in the month in view:
       * the focused date, the selected date, today or the first of the month
       */
      activeDateButton() {
        const calendar = this.datepicker.calendarHolder.calendarViews.children[1];
        if (!calendar) return null;
        const buttons = Array.from(calendar.querySelectorAll("button.dudp__date")), find = (date) => date ? buttons.find((el) => isSameDay(dateOf(el), date)) : void 0;
        return find(this.focusDate) || find(this.anchorDate()) || find(today()) || buttons[0] || null;
      }
      /**
       * Focuses the date that takes the keyboard focus
       */
      focusActiveDate() {
        const { monthsView, yearsView } = this.datepicker.calendarHolder, el = this.viewMode === "calendar" ? this.activeDateButton() : this.viewFocusTarget(this.viewMode === "months" ? monthsView : yearsView);
        if (el) el.focus({ preventScroll: true });
        else this.datepicker.wrapper.focus({ preventScroll: true });
      }
      /**
       * Updates the header with the selection
       */
      updateHeader() {
        const config = this.config, el = this.datepicker.header.selectedDate, format = (date) => this.formatDate(date, config.selectedFormat);
        let text;
        if (config.range) {
          const { rangeFrom: from, rangeTo: to } = this;
          text = from && to && isSameDay(from, to) ? format(from) : `${from ? format(from) : this.dict.startDate} \u2013 ${to ? format(to) : this.dict.endDate}`;
        } else if (config.multiple) {
          const dates = sortDates(this.selectedDates);
          text = dates.length ? format(dates[0]) + (dates.length > 1 ? ` +${dates.length - 1}` : "") : format(this.defaultDate());
        } else {
          text = format(this.selected);
        }
        el.textContent = text;
        toggleClass(el, "dcp_sel-date--range", config.range);
      }
      /**
       * Updates the month and year in view (the years listed, in a year picker), and disables the previous/next buttons at the date limits.
       * The buttons step through months in the calendar, and through years in the months view
       */
      updateNav() {
        const { btnPrev, btnNext, viewLabel } = this.datepicker.calendarHolder, { i18n: locale, type } = this.config, monthLabel = (offset) => {
          const month = new Date(this.viewYear, this.viewMonth + offset, 1);
          return `${locale.months[month.getMonth()]} ${this.displayYear(month.getFullYear())}`;
        }, yearLabel = (offset) => String(this.displayYear(this.viewYear + offset)), stepLabel = this.viewMode === "calendar" ? monthLabel : yearLabel;
        if (type === "year") {
          const [start, end] = this.yearSpan();
          viewLabel.textContent = `${this.displayYear(start)} \u2013 ${this.displayYear(end)}`;
        } else {
          viewLabel.textContent = this.viewMode === "months" || type === "month" ? yearLabel(0) : monthLabel(0);
        }
        btnPrev.disabled = !this.canMove("prev");
        btnNext.disabled = !this.canMove("next");
        btnPrev.setAttribute("aria-label", stepLabel(-1));
        btnNext.setAttribute("aria-label", stepLabel(1));
      }
      /**
       * `true` if the previous/next month (year, in the months view) has selectable dates
       * @param direction Direction
       */
      canMove(direction) {
        const { min, max } = this.limits, byYear = this.viewMode === "months";
        if (direction === "next") return !max || (byYear ? new Date(this.viewYear + 1, 0, 1) : new Date(this.viewYear, this.viewMonth + 1, 1)) <= max;
        return !min || (byYear ? new Date(this.viewYear, 0, 0) : new Date(this.viewYear, this.viewMonth, 0)) >= min;
      }
      /**
       * Slides the calendar to the previous or next month; in a month picker's months view, moves to the previous or next year
       * @param direction Direction
       * @param focus `true` to focus the active date once the calendar has moved
       * @returns `false` if the calendar can't move
       */
      move(direction, focus = false) {
        if (this.viewMode === "months" && this.config.type === "month") {
          if (!this.canMove(direction)) return false;
          this.viewYear += direction === "next" ? 1 : -1;
          this.renderView("months");
          return true;
        }
        if (this.animating || this.viewMode !== "calendar" || !this.canMove(direction)) return false;
        const isNext = direction === "next", views = this.datepicker.calendarHolder.calendarViews, animateClass = `dp__animate-${isNext ? "left" : "right"}`, target = new Date(this.viewYear, this.viewMonth + (isNext ? 1 : -1), 1), adjacent = new Date(target.getFullYear(), target.getMonth() + (isNext ? 1 : -1), 1), calendar = this.buildCalendar(adjacent.getFullYear(), adjacent.getMonth());
        this.viewYear = target.getFullYear();
        this.viewMonth = target.getMonth();
        this.animating = true;
        this.updateNav();
        Array.from(views.children).forEach((el) => el.classList.add(animateClass));
        clearTimeout(this.moveTimer);
        this.moveTimer = setTimeout(() => {
          if (isNext) views.appendChild(calendar);
          else views.insertBefore(calendar, views.firstChild);
          views.removeChild(isNext ? views.firstElementChild : views.lastElementChild);
          Array.from(views.children).forEach((el) => el.classList.remove(animateClass));
          this.animating = false;
          this.refreshDates();
          if (focus) this.focusActiveDate();
        }, ANIM_DURATION);
        return true;
      }
      /**
       * Switches the view
       * @param view View name
       * @param animate `false` to switch without animation
       */
      switchView(view, animate = true) {
        var _a;
        const holder = this.datepicker.calendarHolder, { calendarViews: calViews, monthsView, yearsView, btnPrev, btnNext, btnView, nav } = holder, oldView = this.viewMode, base = this.baseView(), stepping = view === "calendar" || view === "months" && this.config.type === "month", hc = "dp__hidden";
        this.viewTimers.forEach((timer) => clearTimeout(timer));
        this.viewTimers.length = 0;
        const later = (fn, ms) => {
          if (animate) this.viewTimers.push(setTimeout(fn, ms));
          else fn();
        };
        this.viewMode = view;
        toggleClass(nav, "dudp__nav--expanded", view !== base);
        btnView.setAttribute("aria-expanded", String(view !== base));
        toggleClass(btnPrev, hc, !stepping);
        toggleClass(btnNext, hc, !stepping);
        if (view === "calendar") {
          const current = calViews.children[1];
          this.updateNav();
          calViews.classList.add("dp__animate-out");
          calViews.classList.remove(hc);
          if (animate && current && oldView !== "calendar") current.classList.add("dp__zooming", "dp__animate-zoom");
          later(() => {
            calViews.classList.remove("dp__animate-out");
            current == null ? void 0 : current.classList.remove("dp__animate-zoom");
          }, 10);
          monthsView.classList.add("dp__animate-out");
          yearsView.classList.add(hc);
          later(() => {
            current == null ? void 0 : current.classList.remove("dp__zooming");
            monthsView.classList.add(hc);
            monthsView.classList.remove("dp__animate-out");
          }, ANIM_DURATION);
          if (animate && oldView !== "calendar") later(() => this.focusActiveDate(), ANIM_DURATION);
        } else {
          const shown = view === "months" ? monthsView : yearsView, other = view === "months" ? yearsView : monthsView;
          this.renderView(view);
          calViews.classList.add("dp__animate-out");
          shown.classList.add("dp__animate-out");
          shown.classList.remove(hc);
          other.classList.add(hc);
          if (view === "years") this.scrollToYear();
          later(() => shown.classList.remove("dp__animate-out"), 10);
          later(() => {
            calViews.classList.add(hc);
            calViews.classList.remove("dp__animate-out");
          }, ANIM_DURATION);
          if (animate) (_a = this.viewFocusTarget(shown)) == null ? void 0 : _a.focus({ preventScroll: true });
        }
      }
      /**
       * Returns the button of the months or years view that takes the focus: the selected one, or the first enabled one
       * @param view Months or years view
       */
      viewFocusTarget(view) {
        return view.querySelector(".selected") || view.querySelector("button:not([disabled])");
      }
      /**
       * Renders the months or years view
       * @param view View name
       */
      renderView(view) {
        const { monthsView, yearsView } = this.datepicker.calendarHolder, locale = this.config.i18n, now = today(), { min, max } = this.limits;
        if (view === "months") {
          empty(monthsView);
          for (let month = 0; month < 12; month++) {
            const first = new Date(this.viewYear, month, 1), last = new Date(this.viewYear, month + 1, 0), el = createButton("dudp__month", locale.shortMonths[month]);
            el.dataset.month = String(month);
            el.setAttribute("aria-label", `${locale.months[month]} ${this.displayYear(this.viewYear)}`);
            el.disabled = min !== null && last < min || max !== null && first > max;
            toggleClass(el, "current", month === now.getMonth() && this.viewYear === now.getFullYear());
            monthsView.appendChild(el);
          }
        } else {
          const [start, end] = this.yearSpan();
          empty(yearsView);
          for (let year = start; year <= end; year++) {
            const el = createButton("dudp__year", String(this.displayYear(year)));
            el.dataset.year = String(year);
            toggleClass(el, "current", year === now.getFullYear());
            yearsView.appendChild(el);
          }
        }
        this.refreshViewSelection();
        this.updateNav();
      }
      /**
       * Marks the selected months and years: in a month or year picker the selection, otherwise the month and year in view
       */
      refreshViewSelection() {
        const { monthsView, yearsView } = this.datepicker.calendarHolder, type = this.config.type, mark = (el, selected) => {
          toggleClass(el, "selected", selected);
          el.setAttribute("aria-pressed", String(selected));
        };
        monthsView.querySelectorAll("button.dudp__month").forEach((el) => {
          const month = Number(el.dataset.month);
          mark(el, type === "month" ? this.isSelected(new Date(this.viewYear, month, 1)) : month === this.viewMonth);
        });
        yearsView.querySelectorAll("button.dudp__year").forEach((el) => {
          const year = Number(el.dataset.year);
          mark(el, type === "year" ? this.isSelected(new Date(year, 0, 1)) : year === this.viewYear);
        });
      }
      /**
       * `true` if the date is selected in the UI (default and multiple modes)
       * @param date Date
       */
      isSelected(date) {
        return this.config.multiple ? this.selectedDates.some((d) => isSameDay(d, date)) : isSameDay(this.selected, date);
      }
      /**
       * Returns the first and last years listed in the years view: `priorYears` before and `laterYears` after the year in view,
       * within the date limits
       */
      yearSpan() {
        const { min, max } = this.limits, config = this.config;
        let start = this.viewYear - config.priorYears, end = this.viewYear + config.laterYears;
        if (min) start = Math.max(start, min.getFullYear());
        if (max) end = Math.min(end, max.getFullYear());
        return [start, end];
      }
      /**
       * Scrolls the years view to the year in view
       */
      scrollToYear() {
        const yearsView = this.datepicker.calendarHolder.yearsView, year = yearsView.querySelector(`.dudp__year[data-year="${this.viewYear}"]`);
        if (year) yearsView.scrollTop = year.offsetTop - (yearsView.clientHeight - year.offsetHeight) / 2;
      }
      /**
       * Handles a click on a date
       * @param el Date element
       */
      onDateClick(el) {
        const date = dateOf(el);
        this.focusDate = date;
        this.select(date);
      }
      /**
       * Selects a date (a month or year in a month or year picker) in the UI
       * @param date Date
       */
      select(date) {
        const config = this.config;
        if (this.isUnavailable(date)) return;
        if (config.range) {
          if (this.startsOver(date)) {
            this.rangeFrom = date;
            this.rangeTo = null;
          } else if (this.isRangeStart(date)) {
            this.rangeFrom = date;
          } else {
            this.rangeTo = date;
          }
        } else if (config.multiple) {
          this.selectedDates = this.isSelected(date) ? this.selectedDates.filter((d) => !isSameDay(d, date)) : this.selectedDates.concat(date);
        } else {
          this.selected = date;
          if (config.auto) return this.commit();
        }
        if (config.type === "date") this.refreshDates();
        else this.refreshViewSelection();
        this.updateHeader();
      }
      /**
       * `true` if clicking the date starts a new range from it: the range is complete and `rangeReselect` is `'restart'`,
       * or moving the nearest end there would make the range longer than `maxRange`
       * @param date Date
       */
      startsOver(date) {
        const { rangeFrom, rangeTo } = this;
        if (!rangeFrom || !rangeTo) return false;
        if (this.config.rangeReselect !== "nearest") return true;
        const isStart = this.isRangeStart(date);
        return this.exceedsMaxRange(isStart ? date : rangeFrom, isStart ? rangeTo : date);
      }
      /**
       * `true` if clicking the date sets the start of the range, `false` if it sets the end:
       * the start before the range, the end after it, and the nearer one within it
       * @param date Date
       */
      isRangeStart(date) {
        const { rangeFrom: from, rangeTo: to } = this;
        if (!from || date < from) return true;
        if (!to || date > to) return false;
        if (isSameDay(date, to)) return true;
        if (isSameDay(date, from)) return false;
        return date.getTime() - from.getTime() <= to.getTime() - date.getTime();
      }
      /**
       * Previews the range a click on the date would select
       * @param date Hovered date; `null` to clear the preview
       */
      previewRange(date) {
        const views = this.datepicker.calendarHolder.calendarViews, show = date !== null && this.rangeFrom !== null && !this.isUnavailable(date) && !isSameDay(date, this.rangeFrom) && !isSameDay(date, this.rangeTo) && !this.startsOver(date), isFrom = show && this.isRangeStart(date), from = isFrom ? date : this.rangeFrom, to = isFrom ? this.rangeTo : date;
        views.querySelectorAll("button.dudp__date").forEach((el) => {
          const d = dateOf(el), hovered = show && isSameDay(d, date);
          toggleClass(el, "range-from-preview", hovered && isFrom);
          toggleClass(el, "range-to-preview", hovered && !isFrom);
          toggleClass(el, "in-range-preview", show && !!from && !!to && d > from && d < to);
        });
      }
      /**
       * Keyboard handling: Escape closes; in the calendar the arrow keys, Home/End and PageUp/PageDown
       * (with Shift: a year) move the focus between dates
       * @param e Keyboard event
       */
      onKeydown(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          return this.close(true);
        }
        if (e.key === "Tab") return this.trapFocus(e);
        const target = e.target, dateEl = target.closest("button.dudp__date");
        if (dateEl && this.viewMode === "calendar") {
          const date = dateOf(dateEl), weekday = (date.getDay() - this.firstDayIndex() + 7) % 7;
          let next = null;
          switch (e.key) {
            case "ArrowLeft":
              next = addDays(date, -1);
              break;
            case "ArrowRight":
              next = addDays(date, 1);
              break;
            case "ArrowUp":
              next = addDays(date, -7);
              break;
            case "ArrowDown":
              next = addDays(date, 7);
              break;
            case "Home":
              next = addDays(date, -weekday);
              break;
            case "End":
              next = addDays(date, 6 - weekday);
              break;
            case "PageUp":
              next = addMonths(date, e.shiftKey ? -12 : -1);
              break;
            case "PageDown":
              next = addMonths(date, e.shiftKey ? 12 : 1);
              break;
          }
          if (next) {
            e.preventDefault();
            this.moveFocus(next);
          }
        } else if (target === this.datepicker.wrapper && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          this.move(e.key === "ArrowLeft" ? "prev" : "next");
        }
      }
      /**
       * Moves the keyboard focus to a date, sliding the calendar to its month if needed
       * @param date Date to focus
       */
      moveFocus(date) {
        if (this.animating) return;
        const monthDiff = (date.getFullYear() - this.viewYear) * 12 + date.getMonth() - this.viewMonth, previous = this.focusDate;
        this.focusDate = date;
        if (monthDiff === 0) {
          this.refreshDates();
          this.focusActiveDate();
        } else if (Math.abs(monthDiff) === 1) {
          if (!this.move(monthDiff > 0 ? "next" : "prev", true)) this.focusDate = previous;
        } else if (!this.isBeyondLimits(date)) {
          this.viewYear = date.getFullYear();
          this.viewMonth = date.getMonth();
          this.renderCalendars();
          this.focusActiveDate();
        } else {
          this.focusDate = previous;
        }
      }
      /**
       * Keeps the Tab focus within the date picker dialog
       * @param e Keyboard event
       */
      trapFocus(e) {
        if (this.config.inline) return;
        const focusable = Array.from(this.datepicker.wrapper.querySelectorAll("button")).filter((el) => !el.disabled && el.tabIndex >= 0 && !el.closest(".dp__hidden, [inert]"));
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1], active = document.activeElement;
        if (e.shiftKey && (active === first || active === this.datepicker.wrapper)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
      /**
       * Moves to the previous or next month with a horizontal swipe (touch and pen): the calendar follows the finger,
       * then slides on if the swipe went far or fast enough, or back if not. In a month picker's months view, a swipe changes the year
       */
      bindSwipe() {
        const { views, calendarViews } = this.datepicker.calendarHolder, calendars = () => Array.from(calendarViews.children), drag = (offset2) => calendars().forEach((el) => {
          el.style.transform = offset2 === null ? "" : `translateX(calc(-100% + ${offset2}px))`;
        });
        let start = null, offset = 0, dragging = false, suppressClick = false;
        views.addEventListener("pointerdown", (e) => {
          suppressClick = false;
          if (e.pointerType === "mouse" || !e.isPrimary || this.animating) return;
          start = { x: e.clientX, y: e.clientY, id: e.pointerId, time: e.timeStamp };
          offset = 0;
          dragging = false;
        });
        views.addEventListener("pointermove", (e) => {
          if (!start || e.pointerId !== start.id) return;
          const deltaX = e.clientX - start.x, deltaY = e.clientY - start.y;
          if (!dragging) {
            if (Math.abs(deltaX) < SWIPE_SLOP && Math.abs(deltaY) < SWIPE_SLOP) return;
            if (Math.abs(deltaY) >= Math.abs(deltaX)) {
              start = null;
              return;
            }
            dragging = true;
            if (views.setPointerCapture) views.setPointerCapture(e.pointerId);
          }
          if (this.viewMode === "calendar") {
            offset = this.canMove(deltaX < 0 ? "next" : "prev") ? deltaX : deltaX / 4;
            drag(offset);
          } else {
            offset = deltaX;
          }
        });
        const end = (e) => {
          if (!start || e.pointerId !== start.id) return;
          const elapsed = Math.max(e.timeStamp - start.time, 1), wasDragging = dragging;
          start = null;
          dragging = false;
          if (!wasDragging) return;
          suppressClick = true;
          const distance = Math.abs(offset), swiped = e.type === "pointerup" && (distance > views.clientWidth / 4 || distance > SWIPE_SLOP * 2 && distance / elapsed > SWIPE_VELOCITY), direction = offset < 0 ? "next" : "prev";
          if (this.viewMode !== "calendar") {
            if (swiped) this.move(direction);
            return;
          }
          drag(null);
          if (swiped && this.move(direction)) return;
          const els = calendars();
          els.forEach((el) => el.classList.add("dp__snap"));
          this.viewTimers.push(setTimeout(() => els.forEach((el) => el.classList.remove("dp__snap")), ANIM_DURATION));
        };
        views.addEventListener("pointerup", end);
        views.addEventListener("pointercancel", end);
        views.addEventListener("click", (e) => {
          if (!suppressClick) return;
          suppressClick = false;
          e.preventDefault();
          e.stopPropagation();
        }, true);
      }
      /**
       * Returns the first day of the week (0 - 6; Sunday - Saturday)
       */
      firstDayIndex() {
        var _a;
        const firstDay = (_a = this.config.firstDay) != null ? _a : this.config.i18n.firstDay;
        return (firstDay % 7 + 7) % 7;
      }
      /** Returns the format of the dates in change data and `data-*` attributes */
      outFormat() {
        return this.config.outFormat || this.config.format;
      }
      /** Returns the input and the range target inputs */
      inputs() {
        return [this.input, this.fromEl, this.toEl].filter((el) => el !== null);
      }
      /**
       * Resolves a range target input
       * @param target Selector or element
       */
      resolveInput(target) {
        if (!target) return null;
        if (typeof target === "string") return document.querySelector(target);
        return isElement(target) ? target : null;
      }
      /**
       * Resolves the element the date picker is added to; falls back to `<body>`
       * @param root Selector or element
       */
      resolveRoot(root) {
        const el = typeof root === "string" ? document.querySelector(root) : root;
        return isElement(el) ? el : document.body;
      }
      /**
       * `true` if the input is disabled, directly or through a disabled `<fieldset>`
       */
      isInputDisabled() {
        return this.input.disabled || this.input.matches(":disabled");
      }
      /**
       * Calls a lifecycle callback
       * @param name Callback name
       */
      emit(name) {
        const callback = this.config.events[name];
        callback == null ? void 0 : callback.call(this, this);
      }
    }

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
    var __objRest = (source, exclude) => {
      var target = {};
      for (var prop in source)
        if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
          target[prop] = source[prop];
      if (source != null && __getOwnPropSymbols)
        for (var prop of __getOwnPropSymbols(source)) {
          if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
            target[prop] = source[prop];
        }
      return target;
    };
    const METHODS = [
      "setValue",
      "setMinDate",
      "setMaxDate",
      "setMinYear",
      "setMaxYear",
      "setPriorYears",
      "setLaterYears",
      "setTheme",
      "setDarkMode",
      "setDisabled",
      "setDisabledDays",
      "setMaxRange",
      "setI18n",
      "show",
      "hide",
      "destroy"
    ];
    let globalOptions = {};
    function isMethod(value) {
      return typeof value === "string" && METHODS.indexOf(value) >= 0;
    }
    function isElementList(value) {
      return Array.isArray(value) || typeof NodeList !== "undefined" && value instanceof NodeList || typeof HTMLCollection !== "undefined" && value instanceof HTMLCollection;
    }
    function resolveConfig(options) {
      const _a = mergeOptions(DEFAULTS, globalOptions, options), { selectFormat, i18n: locale } = _a, merged = __objRest(_a, ["selectFormat", "i18n"]), config = __spreadProps(__spreadValues({}, merged), { i18n: resolveI18n(locale || DEFAULTS.i18n) });
      const hasSelectedFormat = options && options.selectedFormat !== void 0 || globalOptions.selectedFormat !== void 0;
      if (selectFormat && !hasSelectedFormat) config.selectedFormat = selectFormat;
      if (config.type === "month" || config.type === "year") {
        const formats = TYPE_FORMATS[config.type], given = (name) => options && options[name] !== void 0 || globalOptions[name] !== void 0;
        if (!given("format")) config.format = formats.format;
        if (!given("selectedFormat") && !given("selectFormat")) config.selectedFormat = formats.selectedFormat;
      }
      config.disabledDates = (config.disabledDates || []).slice();
      config.disabledDays = (config.disabledDays || []).slice();
      return config;
    }
    function duDatepicker(...args) {
      const [arg0, arg1, arg2] = args, arg0IsList = isElementList(arg0), arg0IsElem = isElement(arg0), hasTarget = typeof arg0 === "string" || arg0IsList || arg0IsElem;
      let inputs;
      if (typeof arg0 === "string") inputs = document.querySelectorAll(arg0);
      else if (arg0IsList) inputs = arg0;
      else if (arg0IsElem) inputs = [arg0];
      else inputs = document.querySelectorAll(DEFAULT_CLASS);
      const options = !hasTarget && arg0 && typeof arg0 === "object" ? arg0 : hasTarget && arg1 && typeof arg1 === "object" ? arg1 : void 0;
      const method = hasTarget && typeof arg1 === "string" ? arg1 : null;
      if (method !== null && method !== "set" && !isMethod(method))
        throw new Error(`duDatepicker: unknown method "${method}".`);
      const setters = method === "set" && arg2 && typeof arg2 === "object" && !Array.isArray(arg2) ? arg2 : null;
      if (setters) {
        Object.keys(setters).forEach((name) => {
          if (!isMethod(name) || name === "show" || name === "hide" || name === "destroy")
            throw new Error(`duDatepicker: "${name}" can't be called with "set".`);
        });
      }
      Array.from(inputs).forEach((el) => {
        const host = el;
        let picker = host[DATA_KEY];
        if (!picker) {
          if (method === "destroy") return;
          picker = host[DATA_KEY] = new DatePicker(host, resolveConfig(options));
        }
        if (setters) {
          const target = picker;
          Object.keys(setters).forEach((name) => target[name].call(picker, setters[name]));
        } else if (method !== null && method !== "set") {
          picker[method].apply(picker, args.slice(2));
        }
      });
    }
    duDatepicker.defaults = function(options) {
      globalOptions = mergeOptions(options);
    };
    duDatepicker.i18n = i18n;

    return duDatepicker;

}));
