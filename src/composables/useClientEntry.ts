// Mijoz saytidan ("Biznes paneli" tugmasi orqali) kelinganini eslab qoladi.
// Faqat shunda login/ro'yxatdan o'tish sahifasida "Bosh sahifaga" (mijoz saytiga) qaytish tugmasi chiqadi —
// Google yoki to'g'ridan-to'g'ri havola orqali kelgan biznes egasiga u kerak emas.

const KEY = 'ontime-from-client'

export const clientAppUrl = (
  (import.meta.env.VITE_CLIENT_APP_URL as string | undefined) || 'https://salonqueue.netlify.app'
).replace(/\/$/, '')

/** main.ts da, router ishga tushishidan oldin chaqiriladi (keyin ?from= redirectda yo'qoladi) */
export function captureClientEntry(): void {
  try {
    const url = new URL(window.location.href)
    let fromClient = url.searchParams.get('from') === 'client'
    if (!fromClient && document.referrer) {
      fromClient = new URL(document.referrer).origin === new URL(clientAppUrl).origin
    }
    if (fromClient) sessionStorage.setItem(KEY, '1')
  } catch {
    /* sessionStorage yoki URL ishlamasa — tugma shunchaki chiqmaydi */
  }
}

export function cameFromClient(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** Muvaffaqiyatli kirishdan keyin — keyinroq chiqib ketsa, tugma qayta chiqmasin */
export function clearClientEntry(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
