/**
 * Writes a moment for a field of type `date`.
 * @param date The moment, now when none is given.
 * @returns `2026-12-21`, on the calendar of the device.
 */
export function dayField(date: Date | string = new Date()): string {
  const moment = new Date(date)
  return [moment.getFullYear(), String(moment.getMonth() + 1).padStart(2, '0'), String(moment.getDate()).padStart(2, '0')].join('-')
}

/**
 * Writes the hour of a moment for a field of type `time`.
 * @param date The moment.
 * @returns `10:00`, or nothing at midnight, which is a day without an hour.
 */
export function timeField(date: Date | string): string {
  const moment = new Date(date)
  const time = [moment.getHours(), moment.getMinutes()].map(part => String(part).padStart(2, '0')).join(':')
  return time === '00:00' ? '' : time
}

/**
 * Reads the two fields of a moment.
 * @param day The day; without one, there is no moment.
 * @param time The hour, if it has one.
 * @returns The moment for the site, or null.
 */
export const momentOf = (day: string, time = ''): string | null => day ? new Date(`${day}T${time || '00:00'}`).toISOString() : null

/**
 * Moves a day on the calendar.
 * @param day The day, as `YYYY-MM-DD`.
 * @param count How many days later.
 * @returns The day, written the same way.
 */
export function addDays(day: string, count: number): string {
  const moment = new Date(`${day}T00:00`)
  moment.setDate(moment.getDate() + count)
  return dayField(moment)
}
