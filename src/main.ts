import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router'
import i18n from './i18n'

import { registerSW } from 'virtual:pwa-register'
import { initPwaInstall } from './composables/usePwaInstall'
import { captureClientEntry } from './composables/useClientEntry'
import { initAnalytics } from './analytics'

captureClientEntry()

initPwaInstall()

registerSW({
    immediate: true,
})

const savedTheme = localStorage.getItem('ontime-theme')
const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
document.documentElement.classList.toggle('dark', savedTheme ? savedTheme === 'dark' : prefersDark)

const app = createApp(App)
app.use(createPinia())
app.use(router)
// Statistika: VITE_GA_ID / VITE_YM_ID berilgan bo'lsa (faqat production)
initAnalytics(router)
app.use(i18n)
app.mount('#app')

router.isReady().then(() => {
    const { query } = router.currentRoute.value
    if ('from' in query) {
        const { from: _from, ...rest } = query
        router.replace({ query: rest })
    }
})