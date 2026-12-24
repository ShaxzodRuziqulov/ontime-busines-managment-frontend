import { dateLocale } from '@/i18n'

// Intl.DateTimeFormat yaratish qimmat (toLocaleTimeString har chaqiruvda yangisini yaratadi).
// Har til uchun bitta formatlovchi yaratib, qayta ishlatamiz — jadvalda yuzlab kartada sezilarli tezlashadi.
const clockFormatters = new Map<string, Intl.DateTimeFormat>()

/** ISO vaqtni joriy tilda "HH:MM" ko'rinishida qaytaradi */
export function formatClock(iso: string): string {
  const locale = dateLocale()
  let formatter = clockFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
    clockFormatters.set(locale, formatter)
  }
  return formatter.format(new Date(iso))
}
