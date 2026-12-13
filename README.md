duDatepicker
=========
[![vanilla js](https://img.shields.io/npm/dt/@dmuy/datepicker?style=flat-square)](https://www.npmjs.com/package/@dmuy/datepicker)

<a href='https://ko-fi.com/dionleeuy' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://cdn.ko-fi.com/cdn/kofi1.png?v=3' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

Material design inspired date picker plugin, with date range and multiple dates modes. Originally extracted from the [DCalendar plugin](https://github.com/dmuy/DCalendar).

## Documentation
* [Installation](https://github.com/dmuy/duDatepicker/wiki/Installation)
* [Options](https://github.com/dmuy/duDatepicker/wiki/Options)
  * [Configurations](https://github.com/dmuy/duDatepicker/wiki/Options#configurations)
    * [Callback Functions](https://github.com/dmuy/duDatepicker/wiki/Options#callback-functions)
  * [Formatting](https://github.com/dmuy/duDatepicker/wiki/Options#formatting)
* [Usage](https://github.com/dmuy/duDatepicker/wiki/Usage)
  * [Built-in Methods](https://github.com/dmuy/duDatepicker/wiki/Usage#usable-built-in-methods)
  * [Min and Max](https://github.com/dmuy/duDatepicker/wiki/Usage#min-and-max)
  * [Disabling Dates/Days](https://github.com/dmuy/duDatepicker/wiki/Usage#disabling-specific-dates-andor-days)
  * [Date Range](https://github.com/dmuy/duDatepicker/wiki/Usage#date-range)
  * [Internationalization](https://github.com/dmuy/duDatepicker/wiki/Usage#internationalization)
  * [Event Handling](https://github.com/dmuy/duDatepicker/wiki/Usage#event-handling)
  * [Themes](https://github.com/dmuy/duDatepicker/wiki/Usage#themes)
* [Usage (Vue)](https://github.com/dmuy/duDatepicker/wiki/Usage-(Vue))
  * [Nuxt](https://github.com/dmuy/duDatepicker/wiki/Usage-(Vue)#nuxt)

[**DEMO**](https://dmuy.github.io/duDatepicker/)

## TypeScript & modules
The library is written in TypeScript and ships its own type definitions.

```ts
import duDatepicker, { type DatePickerOptions } from '@dmuy/datepicker'
import '@dmuy/datepicker/dist/duDatepicker.css'

const options: DatePickerOptions = {
    format: 'mmmm d, yyyy',
    events: {
        dateChanged(data) {
            if ('date' in data) console.log(data._date, data.date)
        }
    }
}

duDatepicker('#datepicker', options)
duDatepicker('#datepicker', 'setValue', 'August 17, 2026')
duDatepicker('#daterange', { range: true })
duDatepicker('#daterange', 'setValue', [new Date(2026, 7, 1), new Date(2026, 7, 5)])
```

| Build | File |
| --- | --- |
| ES module (bundlers, `import`) | `dist/duDatepicker.mjs` |
| UMD (`<script>`, `require()`) | `dist/duDatepicker.js`, `dist/duDatepicker.min.js` |
| Vue 2 plugin | `@dmuy/datepicker/vue-datepicker` |
| Vue 3 plugin | `@dmuy/datepicker/vue3-datepicker` (also exports `DuDatepicker` and `vDuDatepicker`) |

`setValue` accepts a `Date` as well as a string in `format`; in range mode a `[from, to]` pair, and in multiple mode an array. `minDate` and `maxDate` also accept a `Date`.

## Month and year pickers
`type: 'month'` selects a month and `type: 'year'` a year. The value is the first of the month, or January 1 of the year. `format` defaults to `mmmm yyyy` and `yyyy`, and `selectedFormat` to `mmm yyyy` and `yyyy`, unless you set them. A month picker's previous/next arrows change the year, and its month and year button opens the years view. Both pickers work with `multiple`, but not with `range`. `minDate`/`maxDate` limit whole months and years: a month can be picked if any of its days is within the limits. `disabledDates` and `disabledDays` only apply to the date picker.

```js
duDatepicker('#month', { type: 'month' })                 // "August 2026"
duDatepicker('#year', { type: 'year', auto: true })       // "2026"
```

## Range selection
`rangeReselect` sets what a click does once a range has both ends:

* `'restart'` (default): the click starts a new range from that date, and the next click sets its end.
* `'nearest'`: the click moves the nearer end of the range to that date. A date before the range moves the start, and a date after it moves the end.

While a range is still missing its end, both modes work the same way: a date after the start sets the end, and a date before it moves the start.

`maxRange` sets the maximum number of days a range can span, counting both ends. Once the start is picked, dates too far from it are disabled. With `'nearest'`, a click that would make the range too long starts a new range from that date. `setMaxRange(days)` changes the limit. The limit applies to picking in the UI. `setValue` doesn't check it.

```js
duDatepicker('#stay', { range: true, rangeReselect: 'nearest' })
duDatepicker('#week', { range: true, maxRange: 7 })
```

## Buddhist Era
`buddhistEra: true` shows years in the Buddhist Era (Gregorian + 543): in the input value, the header, the calendar and the years view. Date strings, such as values, `minDate`, `maxDate` and `disabledDates`, are read in the Buddhist Era too. `Date` objects, `minYear`/`maxYear` and the `dateChanged` `Date` values stay Gregorian.

```js
duDatepicker('#date', { buddhistEra: true, format: 'dd/mm/yyyy' })   // "17/08/2569"
```

## Today button and swipe
`todayBtn: true` adds a button beside the arrows that moves the view to today. It doesn't select today. On touch devices, swipe the calendar left or right to change the month (the year, in a month picker). The calendar follows your finger and snaps back if the swipe is too short.

The Today button label and the month and year picker headlines come from the new `btnToday`, `headlineMonth` and `headlineYear` locale texts. The built-in locales show them in English ("Today", "Select month", "Select year") until they are translated.

## Theming
The picker follows the Material 3 date picker. Built-in themes: `blue` (default), `red`, `green`, `teal`, `purple` (the Material 3 baseline palette) and `indigo`.

Every theme has a dark variant, turned on with the `darkMode` option, the `setDarkMode` method, or per input with the `data-dark-mode` attribute (`data-dark-mode="false"` turns it off). Set either to `'auto'` to follow the system setting (`prefers-color-scheme`), switching live when it changes:

```js
duDatepicker('#datepicker', { theme: 'teal', darkMode: true })
duDatepicker('#other', { theme: 'teal', darkMode: 'auto' })
duDatepicker('#other', 'setDarkMode', false)
```

```html
<input class="duDatepicker-input" data-theme="teal" data-dark-mode>
<input class="duDatepicker-input" data-theme="teal" data-dark-mode="auto">
```

The picker's colors are CSS custom properties, so a theme can also be written in plain CSS:

```css
.dudp__wrapper[data-theme='brand'] {
    --dudp-primary: #00639b;              /* selected date, today, buttons */
    --dudp-on-primary: #fff;
    --dudp-range: #cde5ff;                /* band between the ends of a range */
    --dudp-on-range: #001d32;
    --dudp-range-preview: rgba(26,28,30,.08);
    --dudp-surface: #eef1f6;              /* dialog */
    --dudp-on-surface: #1a1c1e;
    --dudp-on-surface-variant: #42474e;   /* headline, month and year, arrows */
    --dudp-outline-variant: #c2c7cf;      /* divider */
    --dudp-error: #ba1a1a;                /* Clear button */
}
```

Any property left out falls back to the default palette. Dark mode adds the `dudp--dark` class to the wrapper, so a theme's dark variant goes in a `.dudp__wrapper[data-theme='brand'].dudp--dark` rule. To derive a theme, light and dark, from a single color with Sass instead, edit `src/themes/_format.scss` and run `npm run build-theme`.

## Keyboard
Enter on the input opens the picker. In the calendar, the arrow keys move between dates, Home/End go to the start/end of the week, PageUp/PageDown change the month (with Shift, the year), Enter or Space selects, and Escape closes. The month and year button opens the years view, then the months view.

## Upgrading from v2
* The `datechanged` event now carries the data on `event.detail` as well as on `event.data`. The `onchange` event is no longer dispatched (`change` still is).
* Range mode `dateChanged` data (`dateFrom`, `dateTo`) now use `outFormat`, as the other modes and the `data-range-from`/`data-range-to` attributes do.
* Dates are parsed by the `format` configuration alone: month names no longer depend on the browser's `Date` parsing (which failed in Firefox and Safari, and for non-English locales), `yy` years map to 1969 - 2068 instead of 1900 - 1999, and impossible dates (`02/30/2026`) are rejected. `setValue` throws on a value that isn't a date in `format`; an initial input value that isn't one is ignored.
* `minDate`/`maxDate` are read in `format`, then, as in v2, in `mm/dd/yyyy` or any format `Date` understands. `maxDate: 'today'` no longer makes the default date invalid, and the previous/next buttons are disabled at the limit months.
* `disabledDates` ranges work with formats that contain a dash, such as `yyyy-mm-dd`.
* Multiple mode: the input shows the dates in `format` (v2 showed `outFormat`), and clearing no longer produces an invalid date.
* Range mode: a single date (no delimiter) is accepted as a one-day range, and an end date before the start date is swapped.
* The `selectedFormat` option now works; v2 read it as `selectFormat`, which is still accepted.
* `setI18n` formats the committed value again; v2 committed the date selected but not yet confirmed. An unknown locale name throws, and a locale name in `duDatepicker.defaults()` now works.
* Picking a year in the years view goes to the months view, and only navigates: v2 also changed the year of the selected date.
* The days of the adjacent months are no longer shown, and every month has 6 rows so that the dialog keeps its height.
* Calling an unknown method name (`duDatepicker(el, 'nope')`) throws instead of failing with a `TypeError`. Internal methods (`_move`, etc.) are no longer callable this way. `set` only accepts setter methods.
* The Vue 3 plugin's `<du-datepicker>` component and `v-du-datepicker` directive now work. Callbacks passed via the Vue component's `options.events` are no longer dropped.
* `destroy` restores the input's `readOnly` and `hidden` states and those of the range target inputs.
* The `dark` theme is replaced by the `darkMode` option, which works with any theme. `theme: 'dark'` still works and gives the default palette in dark mode.
* The picker now follows the Material 3 design: a "Select date" headline above the selected date, a month and year button with the previous/next arrows beside it, single-letter weekdays (English), and the dialog centered on the screen. The Cancel button is shown by default (`cancelBtn: true`), and the buttons are in sentence case ("Cancel", "Clear"). The controls are `<button>` elements reachable with the keyboard. Custom theme CSS written for v2 needs to be rewritten with the `--dudp-*` properties above.
* The locales gain the `headline`, `startDate` and `endDate` texts, and `Locale` an optional 8th argument, `narrowDays` (weekday labels; defaults to `shorterDays`). Corrected translations: French Cancel ("Annuler"), German Cancel ("Abbrechen"), Portuguese Clear ("Limpar"), Spanish Clear ("Borrar"); Turkish, Persian, Japanese, Vietnamese and Chinese button texts were added.
* Internet Explorer is no longer supported.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build        # JS, type definitions and CSS
npm run build-theme  # custom theme from src/themes/_format.scss
```

## Screenshots
<img width="322" alt="Date picker" src="https://github.com/user-attachments/assets/13727955-c136-4c6c-94ab-fe934e72cb97" />
<img width="322" alt="With Clear button" src="https://github.com/user-attachments/assets/794ff54c-5d7b-429f-b678-2ff9a935354e" />
<img width="322" alt="Month select" src="https://github.com/user-attachments/assets/405ee8ef-a89a-4b14-ad3d-bae21ff158dd" />
<img width="322" alt="Year select" src="https://github.com/user-attachments/assets/68d187e2-a608-414b-8490-7a9ea5746161" />
<img width="322" alt="Date range mode" src="https://github.com/user-attachments/assets/1c1b4b3f-79e0-4a4e-8e4b-d655004fa359" />
<img width="322" alt="Dark mode" src="https://github.com/user-attachments/assets/6fc16508-b414-458c-9df6-9e362644a3b1" />
<img width="322" alt="Inline date picker" src="https://github.com/user-attachments/assets/70c1e504-1923-41b4-a70f-f79f65aadf0b" />
<img width="322" alt="Dark mode (inline)" src="https://github.com/user-attachments/assets/79a3f436-4d05-43e1-ac4b-e6840923a137" />
