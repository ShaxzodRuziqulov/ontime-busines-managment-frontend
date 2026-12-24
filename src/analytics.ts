// Statistika (Google Analytics 4 va/yoki Yandex Metrika).
//
// Yoqish uchun .env (yoki Netlify/Vercel → Environment variables) ga ID qo'shing:
//   VITE_GA_ID=G-XXXXXXXXXX      — Google Analytics 4 "Measurement ID"
//   VITE_YM_ID=12345678          — Yandex Metrika hisoblagich raqami
// ID berilmasa yoki dev rejimda — hech narsa yuklanmaydi va hech narsa yuborilmaydi.
//
// Maxfiylik: hodisalarga hech qachon ism, telefon, email, login yoki ID yuborilmaydi.
import type { Router } from 'vue-router'

type Params = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    ym?: ((...args: unknown[]) => void) & { a?: unknown[]; l?: number }
  }
}

const GA_ID = (import.meta.env.VITE_GA_ID as string | undefined)?.trim() || ''
const YM_ID = Number(import.meta.env.VITE_YM_ID) || 0

let enabled = false
// Birinchi sahifa yuborilgunga qadar router o'tishlari e'tiborsiz qoldiriladi (ikki marta sanalmasin)
let started = false

function loadScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

function initGa() {
  window.dataLayer = window.dataLayer || []
  // gtag rasmiy snippet'i aynan `arguments` obyektini kutadi
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  // SPA: sahifa ko'rishlarni o'zimiz router orqali yuboramiz
  window.gtag('config', GA_ID, { send_page_view: false, anonymize_ip: true })
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`)
}

function initYm() {
  // Rasmiy snippet kabi: tag.js yuklanguncha chaqiruvlar ym.a navbatida turadi
  const queue: unknown[] = []
  const ym = ((...args: unknown[]) => {
    queue.push(args)
  }) as NonNullable<Window['ym']>
  ym.a = queue
  ym.l = Date.now()
  window.ym = ym
  // defer: true — sahifa ko'rishlarni router orqali o'zimiz yuboramiz. Webvisor (ekran yozuvi) o'chiq.
  window.ym(YM_ID, 'init', { defer: true, clickmap: true, trackLinks: true, accurateTrackBounce: true })
  loadScript('https://mc.yandex.ru/metrika/tag.js')
}

function trackPage(path: string) {
  if (!enabled) return
  const url = location.origin + path
  if (GA_ID) window.gtag?.('event', 'page_view', { page_location: url, page_path: path, page_title: document.title })
  if (YM_ID) window.ym?.(YM_ID, 'hit', url, { title: document.title })
}

/** Muhim harakatni yozish (masalan: 'booking_created'). Parametrlarga shaxsiy ma'lumot qo'ymang. */
export function trackEvent(name: string, params?: Params) {
  if (!enabled) return
  if (GA_ID) window.gtag?.('event', name, params ?? {})
  if (YM_ID) window.ym?.(YM_ID, 'reachGoal', name, params)
}

export function initAnalytics(router: Router) {
  if (!import.meta.env.PROD || (!GA_ID && !YM_ID)) return
  // Brauzerda "kuzatma" (Do Not Track) yoqilgan bo'lsa — hurmat qilamiz
  if (navigator.doNotTrack === '1') return
  enabled = true

  // Sahifa yuklanishini sekinlashtirmaslik uchun skriptlar brauzer bo'shaganda yuklanadi
  const start = () => {
    if (GA_ID) initGa()
    if (YM_ID) initYm()
    router.isReady().then(() => {
      trackPage(router.currentRoute.value.fullPath)
      started = true
    })
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 3000 })
  else setTimeout(start, 1500)

  // Keyingi sahifa o'tishlari (query o'zgarishi ham emas — faqat yo'l o'zgarsa)
  router.afterEach((to, from, failure) => {
    if (!started || failure || to.path === from.path) return
    trackPage(to.fullPath)
  })

  // Ilova telefonga o'rnatilganda
  window.addEventListener('appinstalled', () => trackEvent('pwa_installed'))
}
