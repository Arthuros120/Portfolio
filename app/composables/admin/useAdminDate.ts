/** One minute, in milliseconds. */
const MINUTE = 60_000

/** One day, in milliseconds. */
const DAY = 24 * 60 * MINUTE

/**
 * Writes the dates of the private area as its mockup does, at the time of the device.
 * @returns What writes them, from the ISO strings of the server.
 */
export function useAdminDate() {
  const { t } = useI18n()
  const formats = {
    day: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }),
    shortDay: new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' }),
    long: new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }),
    time: new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' }),
  }

  /**
   * Writes a day.
   * @param date The date.
   * @returns “21/12/2026”.
   */
  const day = (date: string) => formats.day.format(new Date(date))

  /**
   * Writes a day of the months around, without its year.
   * @param date The date.
   * @returns “21/12”.
   */
  const dayMonth = (date: string) => formats.shortDay.format(new Date(date))

  /**
   * Writes a day in full, as a title.
   * @param date The date.
   * @returns “Lundi 21 décembre 2026”.
   */
  function long(date: string) {
    const text = formats.long.format(new Date(date))
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  /**
   * Writes an hour.
   * @param date The date.
   * @returns “09:12”.
   */
  const time = (date: string) => formats.time.format(new Date(date))

  /**
   * Writes a full moment. Midnight is a day without an hour: what he dates by hand has none.
   * @param date The date.
   * @returns “08/12/2026 à 09:12”, or “08/12/2026”.
   */
  const full = (date: string) => time(date) === '00:00' ? day(date) : t('admin.date.full', { day: day(date), time: time(date) })

  /**
   * Counts the days from today to a date. Counted on the calendar, so that a change of clocks does not lose one.
   * @param date The date.
   * @returns The number of days, negative in the past.
   */
  function daysAhead(date: string) {
    const [then, now] = [new Date(date), new Date()].map(moment => Date.UTC(moment.getFullYear(), moment.getMonth(), moment.getDate()))
    return (then! - now!) / DAY
  }

  /**
   * Writes a moment for a column.
   * @param date The date.
   * @returns “21/12 09:12”.
   */
  const short = (date: string) => t('admin.date.short', { day: dayMonth(date), time: time(date) })

  /**
   * Writes a moment inside a sentence.
   * @param date The date.
   * @param isTodaySaid Whether today is named; otherwise the time stands alone.
   * @returns “aujourd’hui à 09:02”, “à 09:02” or “le 20/12 à 18:01”.
   */
  function moment(date: string, isTodaySaid = true) {
    const values = { time: time(date) }
    return day(date) === formats.day.format(new Date()) ? t(`admin.date.${isTodaySaid ? 'today' : 'time'}`, values) : t('admin.date.day', { day: dayMonth(date), ...values })
  }

  /**
   * Writes how long ago a moment was.
   * @param date The date.
   * @returns “à l’instant”, “il y a 12 min” or “il y a 15 h”.
   */
  function ago(date: string) {
    const minutes = Math.floor((Date.now() - Date.parse(date)) / MINUTE)
    if (minutes < 1) return t('admin.date.now')
    return minutes < 60 ? t('admin.date.minutesAgo', { count: minutes }) : t('admin.date.hoursAgo', { count: Math.floor(minutes / 60) })
  }

  return { t, day, dayMonth, long, time, full, daysAhead, short, moment, ago }
}
