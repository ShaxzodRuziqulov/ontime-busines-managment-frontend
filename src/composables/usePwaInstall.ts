import { ref, computed } from 'vue'

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{
        outcome: 'accepted' | 'dismissed'
        platform: string
    }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
/** iPhone/iPad: Safari `beforeinstallprompt` bermaydi, o'rnatish faqat "Ulashish → Ekranga qo'shish" orqali */
const isIos = ref(false)
/** iOS uchun qo'llanma oynasi ochiqmi */
const iosGuideOpen = ref(false)

let initialized = false

function detectIos(): boolean {
    const ua = window.navigator.userAgent
    const iPhoneLike = /iphone|ipad|ipod/i.test(ua)
    // iPadOS 13+ o'zini Mac deb ko'rsatadi: sensorli ekran bo'yicha ajratamiz
    const iPadOs = ua.includes('Macintosh') && navigator.maxTouchPoints > 1
    return iPhoneLike || iPadOs
}

function checkInstalled() {
    isInstalled.value =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & {
            standalone?: boolean | undefined
        }).standalone === true
}

function handleBeforeInstallPrompt(event: Event) {
    event.preventDefault()

    deferredPrompt.value = event as BeforeInstallPromptEvent
}

function handleAppInstalled() {
    deferredPrompt.value = null
    isInstalled.value = true
}

function initPwaInstall() {
    if (initialized) return

    initialized = true

    isIos.value = detectIos()
    checkInstalled()

    window.addEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
    )

    window.addEventListener(
        'appinstalled',
        handleAppInstalled
    )
}

export function usePwaInstall() {
    if (typeof window !== 'undefined') {
        initPwaInstall()
    }

    // Android/Chrome: brauzer o'rnatish oynasi tayyor bo'lsa; iOS: har doim (qo'llanma ko'rsatamiz)
    const canInstall = computed(() => {
        if (isInstalled.value) return false
        return deferredPrompt.value !== null || isIos.value
    })

    const openIosGuide = () => { iosGuideOpen.value = true }
    const closeIosGuide = () => { iosGuideOpen.value = false }

    /**
     * true — o'rnatildi, false — bekor qilindi yoki imkoni yo'q,
     * 'ios-guide' — iOS'da qo'llanma ochildi (natijani bilib bo'lmaydi).
     */
    const install = async (): Promise<boolean | 'ios-guide'> => {
        if (!deferredPrompt.value && isIos.value) {
            openIosGuide()
            return 'ios-guide'
        }
        if (!deferredPrompt.value) {
            console.warn('PWA install prompt mavjud emas')
            return false
        }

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

    return {
        canInstall,
        isInstalled,
        isIos,
        iosGuideOpen,
        openIosGuide,
        closeIosGuide,
        install,
    }
}
