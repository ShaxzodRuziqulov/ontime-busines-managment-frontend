import { ref, computed } from 'vue'

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{
        outcome: 'accepted' | 'dismissed'
        platform: string
    }>
}

type Platform = 'ios' | 'android' | 'other'
/** Qaysi qo'llanma ko'rsatiladi: iOS (Safari), Android (brauzer menyusi) yoki ilova ichidagi brauzer */
export type InstallGuideKind = 'ios' | 'android' | 'inapp'

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
const platform = ref<Platform>('other')
/** Telegram / Instagram / Facebook kabi ilovalar ichidagi brauzer — u yerdan o'rnatib bo'lmaydi */
const isInApp = ref(false)
const guideOpen = ref(false)

let initialized = false

function detectPlatform(ua: string): Platform {
    // iPadOS 13+ o'zini Mac deb ko'rsatadi: sensorli ekran bo'yicha ajratamiz
    if (/iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)) return 'ios'
    if (/android/i.test(ua)) return 'android'
    return 'other'
}

function detectInApp(ua: string, p: Platform): boolean {
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|Telegram|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(ua)) return true
    // Android WebView ("; wv)") — boshqa ilova ichida ochilgan sahifa
    if (p === 'android' && /; wv\)/.test(ua)) return true
    // iOS: Safari, Chrome (CriOS), Firefox (FxiOS), Edge (EdgiOS) UA'sida "Safari/" bor; ilova ichidagi WKWebView'da yo'q
    if (p === 'ios' && !/Safari\//.test(ua)) return true
    return false
}

function checkInstalled() {
    isInstalled.value =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

/**
 * main.ts'da ilova ishga tushishidan oldin chaqiriladi: `beforeinstallprompt` sahifa yuklanishi
 * bilan keladi — header ochilishini kutsak (masalan, avval login sahifasi bo'lsa) o'tkazib yuboramiz.
 */
export function initPwaInstall() {
    if (initialized || typeof window === 'undefined') return
    initialized = true

    const ua = window.navigator.userAgent
    platform.value = detectPlatform(ua)
    isInApp.value = detectInApp(ua, platform.value)
    checkInstalled()

    window.addEventListener('beforeinstallprompt', (event: Event) => {
        event.preventDefault()
        deferredPrompt.value = event as BeforeInstallPromptEvent
    })

    window.addEventListener('appinstalled', () => {
        deferredPrompt.value = null
        isInstalled.value = true
        guideOpen.value = false
    })
}

export function usePwaInstall() {
    initPwaInstall()

    /**
     * Tugma ko'rinadimi: brauzer o'rnatish oynasini bergan bo'lsa — har qanday qurilmada;
     * telefon/planshetda (iOS, Android) esa doim — oyna bo'lmasa qo'llanma ochiladi.
     */
    const canInstall = computed(() => {
        if (isInstalled.value) return false
        return deferredPrompt.value !== null || platform.value !== 'other'
    })

    const guideKind = computed<InstallGuideKind>(() => {
        if (isInApp.value) return 'inapp'
        return platform.value === 'ios' ? 'ios' : 'android'
    })

    const isIos = computed(() => platform.value === 'ios')

    const openGuide = () => { guideOpen.value = true }
    const closeGuide = () => { guideOpen.value = false }

    /**
     * true — o'rnatildi, false — bekor qilindi yoki imkoni yo'q,
     * 'guide' — qo'llanma oynasi ochildi (natijani bilib bo'lmaydi).
     */
    const install = async (): Promise<boolean | 'guide'> => {
        // Android Chrome / Edge / Samsung Internet, kompyuter Chrome: tizimning o'z o'rnatish oynasi
        if (deferredPrompt.value && !isInApp.value) {
            const promptEvent = deferredPrompt.value
            deferredPrompt.value = null

            await promptEvent.prompt()
            const { outcome } = await promptEvent.userChoice

            if (outcome === 'accepted') {
                isInstalled.value = true
                return true
            }
            return false
        }

        // iOS (faqat qo'lda), oyna bermaydigan Android brauzerlar, ilova ichidagi brauzerlar — qo'llanma
        if (platform.value !== 'other' || isInApp.value) {
            openGuide()
            return 'guide'
        }

        console.warn('PWA install prompt mavjud emas')
        return false
    }

    return {
        canInstall,
        isInstalled,
        isIos,
        isInApp,
        guideKind,
        guideOpen,
        openGuide,
        closeGuide,
        install,
    }
}
