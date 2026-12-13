import type { Dictionary, LocaleData } from './types.js'

/** Dictionary defaults */
export const DICT_DEFAULTS: Readonly<Dictionary> = Object.freeze({
    btnOk: 'OK',
    btnCancel: 'Cancel',
    btnClear: 'Clear',
    btnToday: 'Today',
    headline: 'Select date',
    headlineMonth: 'Select month',
    headlineYear: 'Select year',
    startDate: 'Start date',
    endDate: 'End date'
})

/**
 * Locale: names of the months and days, first day of the week and UI texts
 */
export class Locale implements LocaleData {
    months: string[]
    shortMonths: string[]
    days: string[]
    shortDays: string[]
    shorterDays: string[]
    narrowDays: string[]
    firstDay: number
    dict: Dictionary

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
    constructor(months: string[], shortMonths: string[] | null | undefined, days: string[],
        shortDays?: string[] | null, shorterDays?: string[] | null, firstDay = 7,
        dict?: Partial<Dictionary> | null, narrowDays?: string[] | null) {
        this.months = months
        this.shortMonths = shortMonths || months.map(x => x.substring(0, 3))
        this.days = days
        this.shortDays = shortDays || days.map(x => x.substring(0, 3))
        this.shorterDays = shorterDays || days.map(x => x.substring(0, 2))
        this.narrowDays = narrowDays || this.shorterDays
        this.firstDay = firstDay
        this.dict = { ...DICT_DEFAULTS, ...dict }
    }
}

/**
 * Returns complete locale data, filling in what a custom locale object leaves out
 * @param data Locale data
 */
export function resolveLocale(data: LocaleData): Locale {
    return data instanceof Locale ? data
        : new Locale(data.months, data.shortMonths, data.days, data.shortDays, data.shorterDays, data.firstDay, data.dict, data.narrowDays)
}

const split = (names: string) => names.split('_')

/**
 * Locale presets
 */
export const presets = {
    /** English */
    en: new Locale(split('January_February_March_April_May_June_July_August_September_October_November_December'), null,
        split('Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday'), null, null, 7, null, split('S_M_T_W_T_F_S')),
    /** Russian */
    ru: new Locale(split('январь_февраль_март_апрель_май_июнь_июль_август_сентябрь_октябрь_ноябрь_декабрь'),
        split('янв._февр._мар._апр._мая_июня_июля_авг._сент._окт._нояб._дек.'),
        split('воскресенье_понедельник_вторник_среда_четверг_пятница_суббота'),
        split('вс_пн_вт_ср_чт_пт_сб'),
        split('вс_пн_вт_ср_чт_пт_сб'), 1, {
            btnCancel: 'Отмена', btnClear: 'Очистить', headline: 'Выберите дату', startDate: 'Начало', endDate: 'Конец'
        }),
    /** Spanish */
    es: new Locale(split('enero_febrero_marzo_abril_mayo_junio_julio_agosto_septiembre_octubre_noviembre_diciembre'), null,
        split('domingo_lunes_martes_miércoles_jueves_viernes_sábado'),
        split('dom._lun._mar._mié._jue._vie._sáb.'), null, 1, {
            btnCancel: 'Cancelar', btnClear: 'Borrar', headline: 'Seleccionar fecha', startDate: 'Inicio', endDate: 'Fin'
        }),
    /** Turkish */
    tr: new Locale(split('Ocak_Şubat_Mart_Nisan_Mayıs_Haziran_Temmuz_Ağustos_Eylül_Ekim_Kasım_Aralık'), null,
        split('Pazar_Pazartesi_Salı_Çarşamba_Perşembe_Cuma_Cumartesi'),
        split('Paz_Pts_Sal_Çar_Per_Cum_Cts'),
        split('Pz_Pt_Sa_Ça_Pe_Cu_Ct'), 1, {
            btnOk: 'Tamam', btnCancel: 'İptal', btnClear: 'Temizle', headline: 'Tarih seçin', startDate: 'Başlangıç', endDate: 'Bitiş'
        }),
    /** Persian */
    fa: new Locale(split('ژانویه_فوریه_مارس_آوریل_مه_ژوئن_ژوئیه_اوت_سپتامبر_اکتبر_نوامبر_دسامبر'),
        split('ژانویه_فوریه_مارس_آوریل_مه_ژوئن_ژوئیه_اوت_سپتامبر_اکتبر_نوامبر_دسامبر'),
        split('یک‌شنبه_دوشنبه_سه‌شنبه_چهارشنبه_پنج‌شنبه_جمعه_شنبه'),
        split('یک‌شنبه_دوشنبه_سه‌شنبه_چهارشنبه_پنج‌شنبه_جمعه_شنبه'),
        split('ی_د_س_چ_پ_ج_ش'), 1, {
            btnOk: 'تأیید', btnCancel: 'لغو', btnClear: 'پاک کردن', headline: 'انتخاب تاریخ', startDate: 'شروع', endDate: 'پایان'
        }),
    /** French */
    fr: new Locale(split('janvier_février_mars_avril_mai_juin_juillet_août_septembre_octobre_novembre_décembre'),
        split('janv._févr._mars_avr._mai_juin_juil._août_sept._oct._nov._déc.'),
        split('dimanche_lundi_mardi_mercredi_jeudi_vendredi_samedi'),
        split('dim._lun._mar._mer._jeu._ven._sam.'),
        split('di_lu_ma_me_je_ve_sa'), 1, {
            btnCancel: 'Annuler', btnClear: 'Effacer', headline: 'Sélectionner une date', startDate: 'Début', endDate: 'Fin'
        }),
    /** German */
    de: new Locale(split('Januar_Februar_März_April_Mai_Juni_Juli_August_September_Oktober_November_Dezember'),
        split('Jan._Feb._März_Apr._Mai_Juni_Juli_Aug._Sep._Okt._Nov._Dez.'),
        split('Sonntag_Montag_Dienstag_Mittwoch_Donnerstag_Freitag_Samstag'),
        split('So._Mo._Di._Mi._Do._Fr._Sa.'),
        split('So_Mo_Di_Mi_Do_Fr_Sa'), 1, {
            btnCancel: 'Abbrechen', btnClear: 'Löschen', headline: 'Datum auswählen', startDate: 'Beginn', endDate: 'Ende'
        }),
    /** Japanese */
    ja: new Locale(split('一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月'),
        split('1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月'),
        split('日曜日_月曜日_火曜日_水曜日_木曜日_金曜日_土曜日'),
        split('日曜_月曜_火曜_水曜_木曜_金曜_土曜'),
        split('日_月_火_水_木_金_土'), 7, {
            btnCancel: 'キャンセル', btnClear: 'クリア', headline: '日付を選択', startDate: '開始日', endDate: '終了日'
        }),
    /** Portuguese */
    pt: new Locale(split('janeiro_fevereiro_março_abril_maio_junho_julho_agosto_setembro_outubro_novembro_dezembro'), null,
        split('Domingo_Segunda-feira_Terça-feira_Quarta-feira_Quinta-feira_Sexta-feira_Sábado'),
        split('Dom_Seg_Ter_Qua_Qui_Sex_Sáb'),
        split('Do_2ª_3ª_4ª_5ª_6ª_Sá'), 1, {
            btnCancel: 'Cancelar', btnClear: 'Limpar', headline: 'Selecionar data', startDate: 'Início', endDate: 'Fim'
        }),
    /** Vietnamese */
    vi: new Locale(split('tháng 1_tháng 2_tháng 3_tháng 4_tháng 5_tháng 6_tháng 7_tháng 8_tháng 9_tháng 10_tháng 11_tháng 12'),
        split('Thg 01_Thg 02_Thg 03_Thg 04_Thg 05_Thg 06_Thg 07_Thg 08_Thg 09_Thg 10_Thg 11_Thg 12'),
        split('chủ nhật_thứ hai_thứ ba_thứ tư_thứ năm_thứ sáu_thứ bảy'),
        split('CN_T2_T3_T4_T5_T6_T7'),
        split('CN_T2_T3_T4_T5_T6_T7'), 1, {
            btnCancel: 'Hủy', btnClear: 'Xóa', headline: 'Chọn ngày', startDate: 'Bắt đầu', endDate: 'Kết thúc'
        }),
    /** Chinese */
    zh: new Locale(split('一月_二月_三月_四月_五月_六月_七月_八月_九月_十月_十一月_十二月'),
        split('1月_2月_3月_4月_5月_6月_7月_8月_9月_10月_11月_12月'),
        split('星期日_星期一_星期二_星期三_星期四_星期五_星期六'),
        split('周日_周一_周二_周三_周四_周五_周六'),
        split('日_一_二_三_四_五_六'), 1, {
            btnOk: '确定', btnCancel: '取消', btnClear: '清除', headline: '选择日期', startDate: '开始日期', endDate: '结束日期'
        })
}

/** Codes of the locale presets */
export type LocaleCode = keyof typeof presets

/**
 * Returns the locale preset with the given code
 * @param code Preset code (i.e. `'ru'`)
 */
export function getPreset(code: string): Locale | undefined {
    return Object.prototype.hasOwnProperty.call(presets, code) ? presets[code as LocaleCode] : undefined
}

/**
 * Resolves the `i18n` option
 * @param value Preset code (i.e. `'ru'`) or locale data
 */
export function resolveI18n(value: string | LocaleData): Locale {
    if (typeof value !== 'string') return resolveLocale(value)

    const preset = getPreset(value)

    if (!preset) throw new Error(`duDatepicker: unknown locale "${value}".`)

    return preset
}

/** Locale presets and the `Locale` class, exposed as `duDatepicker.i18n` */
export const i18n: Readonly<{ Locale: typeof Locale } & Record<LocaleCode, Locale>> = Object.freeze({ Locale, ...presets })
