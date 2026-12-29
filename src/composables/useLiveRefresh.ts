import { onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from '@/composables/useToast'
import { bookingCustomerName } from '@/utils/names'
import type { Booking } from '@/types'

/**
 * Sahifadagi ma'lumotni vaqti-vaqti bilan jimgina yangilash (polling).
 *
 * - Har `LIVE_REFRESH_MS` da `refresh()` chaqiriladi;
 * - tab ko'rinmayotganda so'ramaydi, qaytib kelinganda / internet tiklanganda darhol yangilaydi;
 * - `paused()` true bo'lsa (modal ochiq, saqlanmoqda...) o'tkazib yuboriladi;
 * - oldingi so'rov tugamaguncha yangisi yuborilmaydi.
 *
 * Backend real-time (WebSocket/SSE) qo'shganda faqat shu composable almashtiriladi.
 */
export const LIVE_REFRESH_MS = 15_000

export function useLiveRefresh(refresh: () => Promise<unknown>, paused: () => boolean = () => false) {
  let timer: ReturnType<typeof setInterval> | null = null
  let inFlight = false

  async function tick() {
    if (inFlight || document.hidden || paused()) return
    inFlight = true
    try {
      await refresh()
    } catch {
      // jim: keyingi urinishda yana so'raladi
    } finally {
      inFlight = false
    }
  }

  function onVisible() {
    if (!document.hidden) void tick()
  }

  onMounted(() => {
    timer = setInterval(tick, LIVE_REFRESH_MS)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onVisible)
  })

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('online', onVisible)
  })
}

/** Shu vaqtdan oldin yaratilgan navbat "yangi" sanalmaydi (sahifalash/filtr siljishida noto'g'ri toast chiqmasin) */
const NEW_WINDOW_MS = 10 * 60_000

/**
 * Oldingi va yangi ro'yxatni solishtirib toast chiqaradi:
 * - yangi kelgan navbatlar → info;
 * - mijoz bekor qilgan navbatlar (avval boshqa holatda edi, endi CANCELLED_BY_CUSTOMER) → warning.
 */
export function useNewBookingNotifier() {
  const toast = useToast()
  const { t } = useI18n()

  return function notifyNew(prev: Booking[], next: Booking[]) {
    const prevById = new Map(prev.map((b) => [b.id, b]))
    const since = Date.now() - NEW_WINDOW_MS

    const fresh = next.filter(
      (b) => !prevById.has(b.id) && (!b.createdAt || new Date(b.createdAt).getTime() >= since),
    )
    if (fresh.length === 1) {
      toast.info(t('bookings.newArrived', { name: bookingCustomerName(fresh[0]) }))
    } else if (fresh.length > 1) {
      toast.info(t('bookings.newArrivedMany', { n: fresh.length }))
    }

    const cancelled = next.filter((b) => {
      const old = prevById.get(b.id)
      return !!old && old.status !== 'CANCELLED_BY_CUSTOMER' && b.status === 'CANCELLED_BY_CUSTOMER'
    })
    if (cancelled.length === 1) {
      toast.warning(t('bookings.cancelledByCustomer', { name: bookingCustomerName(cancelled[0]) }))
    } else if (cancelled.length > 1) {
      toast.warning(t('bookings.cancelledByCustomerMany', { n: cancelled.length }))
    }
  }
}
