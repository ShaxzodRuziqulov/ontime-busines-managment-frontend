import { computed, ref } from 'vue'

/**
 * Support/Yordam: o'qilmagan javoblar belgisi (badge).
 *
 * Hozir (backend'da "o'qilmagan" ma'lumoti yo'q) — frontend o'zi hisoblaydi:
 *   murojaatdagi oxirgi "qarshi tomon" xabari shu qurilmada murojaat oxirgi ochilgan vaqtdan
 *   keyin kelgan bo'lsa — o'qilmagan. Ro'yxat har 60 soniyada va ilovaga qaytilganda yangilanadi.
 *
 * Backend tayyor bo'lganda (VITE_SUPPORT_UNREAD_API=true):
 *   - jami son serverdan olinadi (fetchUnreadCount), murojaat ochilganda serverga "o'qildi" yuboriladi (markRead);
 *   - murojaatda `unread: boolean` maydoni kelsa, nuqta shu maydonga qarab chiqadi.
 *   Shunda holat barcha qurilmalarda bir xil bo'ladi.
 */

type Sender = 'USER' | 'OPERATOR'

export interface UnreadTicket {
  id: string
  status: string
  updatedAt: string
  messages?: { sender: Sender; createdAt: string }[] | null
  /** Backend qo'shsa — shu ishlatiladi */
  unread?: boolean
}

export interface SupportUnreadConfig {
  /** Foydalanuvchi va rolga xos kalit (bir qurilmada bir nechta akkaunt bo'lsa aralashmasin) */
  storageKey: string
  /** Kimning xabari "yangi" hisoblanadi: admin uchun USER, foydalanuvchi uchun OPERATOR */
  incoming: Sender
  /** Ro'yxatda xabarlar kelmasa — shu holat "javob keldi" deb olinadi */
  fallbackStatus: string
  fetchTickets: () => Promise<UnreadTicket[]>
  /** Backend endpoint'lari (ixtiyoriy) */
  fetchUnreadCount?: () => Promise<number>
  markRead?: (id: string) => Promise<unknown>
}

const POLL_MS = 60_000
const MAX_SEEN = 300

interface SeenState {
  /** Birinchi ishga tushgan vaqt: undan oldingi eski xabarlar "yangi" sanalmaydi */
  since: number
  seen: Record<string, number>
}

const tickets = ref<UnreadTicket[]>([])
const serverCount = ref<number | null>(null)
const state = ref<SeenState>({ since: Date.now(), seen: {} })
let config: SupportUnreadConfig | null = null
let timer: ReturnType<typeof setInterval> | null = null
let inFlight = false

function loadState(key: string): SeenState {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')
    if (raw && typeof raw.since === 'number' && raw.seen && typeof raw.seen === 'object') return raw
  } catch { /* buzilgan qiymat — yangidan boshlaymiz */ }
  const fresh = { since: Date.now(), seen: {} }
  localStorage.setItem(key, JSON.stringify(fresh))
  return fresh
}

function saveState() {
  if (!config) return
  const entries = Object.entries(state.value.seen)
  if (entries.length > MAX_SEEN) {
    state.value.seen = Object.fromEntries(entries.sort((a, b) => b[1] - a[1]).slice(0, MAX_SEEN))
  }
  localStorage.setItem(config.storageKey, JSON.stringify(state.value))
}

function lastIncomingAt(t: UnreadTicket): number | null {
  if (!config) return null
  const msgs = t.messages
  if (msgs && msgs.length) {
    // Faqat eng oxirgi xabar qarshi tomondan bo'lsa: undan keyin javob yozilgan bo'lsa — o'qilgan
    const last = msgs[msgs.length - 1]
    return last.sender === config.incoming ? Date.parse(last.createdAt) || null : null
  }
  return t.status === config.fallbackStatus ? Date.parse(t.updatedAt) || null : null
}

export function isTicketUnread(t: UnreadTicket): boolean {
  if (!config) return false
  const seenAt = state.value.seen[t.id] ?? 0
  // Server maydoni bor bo'lsa — unga ishonamiz (shu qurilmada hozirgina ochilgani bundan mustasno)
  if (typeof t.unread === 'boolean') return t.unread && seenAt < (Date.parse(t.updatedAt) || 0)
  const at = lastIncomingAt(t)
  return at !== null && at > Math.max(state.value.since, seenAt)
}

const localCount = computed(() => tickets.value.filter(isTicketUnread).length)
export const supportUnreadCount = computed(() => serverCount.value ?? localCount.value)

/** Sahifa o'zi yuklagan ro'yxatni beradi — qo'shimcha so'rovsiz belgi darhol yangilanadi */
export function ingestTickets(list: UnreadTicket[]) {
  const byId = new Map(tickets.value.map((t) => [t.id, t]))
  for (const t of list) byId.set(t.id, t)
  tickets.value = [...byId.values()]
}

/** Murojaat ochilganda chaqiriladi */
export function markTicketSeen(t: UnreadTicket) {
  if (!config) return
  const wasUnread = isTicketUnread(t)
  state.value = { ...state.value, seen: { ...state.value.seen, [t.id]: Math.max(Date.now(), lastIncomingAt(t) ?? 0) } }
  saveState()
  ingestTickets([t])
  if (wasUnread && serverCount.value !== null) serverCount.value = Math.max(0, serverCount.value - 1)
  config.markRead?.(t.id).catch(() => { /* keyingi so'rovda tuzaladi */ })
}

export async function refreshSupportUnread() {
  if (!config || inFlight || document.visibilityState === 'hidden') return
  inFlight = true
  const cfg = config
  try {
    if (cfg.fetchUnreadCount) {
      const n = await cfg.fetchUnreadCount()
      if (config === cfg) serverCount.value = n
    } else {
      const list = await cfg.fetchTickets()
      if (config === cfg) tickets.value = list
    }
  } catch {
    // Tarmoq xatosi — belgi avvalgi holatda qoladi, keyingi urinishda yangilanadi
  } finally {
    inFlight = false
  }
}

function onVisible() {
  if (document.visibilityState === 'visible') refreshSupportUnread()
}

export function startSupportUnread(cfg: SupportUnreadConfig) {
  if (config?.storageKey === cfg.storageKey) return
  stopSupportUnread()
  config = cfg
  state.value = loadState(cfg.storageKey)
  refreshSupportUnread()
  timer = setInterval(refreshSupportUnread, POLL_MS)
  document.addEventListener('visibilitychange', onVisible)
}

export function stopSupportUnread() {
  if (timer) clearInterval(timer)
  timer = null
  document.removeEventListener('visibilitychange', onVisible)
  config = null
  tickets.value = []
  serverCount.value = null
}
