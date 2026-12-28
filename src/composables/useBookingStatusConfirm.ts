import { ref } from 'vue'
import type { BookingStatus } from '@/types'

/** Qaytarib bo'lmaydigan holatlar: bularga o'tishdan oldin tasdiq so'raladi. */
const CONFIRM_STATUSES: readonly BookingStatus[] = ['CANCELLED_BY_BUSINESS', 'NO_SHOW']

/**
 * Bron holatini o'zgartirishdan oldin tasdiq so'rash.
 *   if (!(await askStatusConfirm(status))) return
 * Shablonda: <BookingStatusConfirmModal v-if="confirmingStatus" ... />
 */
export function useBookingStatusConfirm() {
  const confirmingStatus = ref<BookingStatus | null>(null)
  let resolver: ((ok: boolean) => void) | null = null

  function askStatusConfirm(status: BookingStatus): Promise<boolean> {
    if (!CONFIRM_STATUSES.includes(status)) return Promise.resolve(true)
    resolver?.(false) // oldingi ochiq so'rov bo'lsa, u bekor bo'ladi
    confirmingStatus.value = status
    return new Promise((resolve) => {
      resolver = resolve
    })
  }

  function resolveStatusConfirm(ok: boolean) {
    confirmingStatus.value = null
    resolver?.(ok)
    resolver = null
  }

  return { confirmingStatus, askStatusConfirm, resolveStatusConfirm }
}
