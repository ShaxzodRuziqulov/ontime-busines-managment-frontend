<template>
  <Teleport to="body">
    <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0"
    >
      <div
          v-if="guideOpen"
          class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4"
          @click.self="closeGuide"
      >
        <div
            role="dialog"
            aria-modal="true"
            :aria-label="title"
            class="w-full max-w-sm rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl dark:bg-slate-800"
        >
          <div class="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden dark:bg-slate-600" />

          <div class="flex items-center gap-3">
            <img src="/apple-touch-icon-180.png" alt="" class="h-12 w-12 rounded-xl shadow-sm" />
            <div class="min-w-0">
              <h2 class="text-base font-black text-slate-900 dark:text-white">{{ title }}</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ subtitle }}</p>
            </div>
          </div>

          <ol class="mt-5 space-y-3">
            <li v-for="(step, i) in steps" :key="i" class="flex items-center gap-3">
              <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <component :is="step.icon" class="h-5 w-5" :stroke-width="2.2" />
              </span>
              <p class="text-sm text-slate-700 dark:text-slate-200">
                <span class="font-bold">{{ i + 1 }}.</span> {{ step.text }}
              </p>
            </li>
          </ol>

          <p class="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
            {{ t(guideKind === 'inapp' ? 'pwa.inAppNote' : guideKind === 'ios' ? 'pwa.iosNote' : 'pwa.androidNote') }}
          </p>

          <!-- Ilova ichidagi brauzer: havolani nusxalash / Android'da to'g'ridan-to'g'ri Chrome'da ochish -->
          <div v-if="guideKind === 'inapp'" class="mt-4 grid gap-2" :class="isAndroid ? 'grid-cols-2' : 'grid-cols-1'">
            <a
                v-if="isAndroid"
                :href="chromeIntent"
                class="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <Globe class="h-4 w-4" /> {{ t('pwa.openInChrome') }}
            </a>
            <button
                type="button"
                class="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                @click="copyLink"
            >
              <component :is="copied ? Check : Copy" class="h-4 w-4" />
              {{ copied ? t('pwa.linkCopied') : t('pwa.copyLink') }}
            </button>
          </div>

          <button
              type="button"
              :class="[
                'mt-4 w-full cursor-pointer rounded-xl py-2.5 text-sm font-bold transition',
                guideKind === 'inapp'
                  ? 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              ]"
              @click="closeGuide"
          >
            {{ t('pwa.iosOk') }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { Share, SquarePlus, Check, MoreVertical, Download, Globe, Copy, MousePointerClick } from 'lucide-vue-next'
import { usePwaInstall } from '@/composables/usePwaInstall'

const { t } = useI18n()
const { guideOpen, guideKind, isIos, closeGuide } = usePwaInstall()

const isAndroid = computed(() => !isIos.value)

const title = computed(() => (guideKind.value === 'inapp' ? t('pwa.inAppTitle') : t('pwa.iosTitle')))
const subtitle = computed(() => {
  if (guideKind.value === 'inapp') return t('pwa.inAppSubtitle')
  return guideKind.value === 'ios' ? t('pwa.iosSubtitle') : t('pwa.androidSubtitle')
})

const steps = computed<{ icon: Component; text: string }[]>(() => {
  if (guideKind.value === 'ios') {
    return [
      { icon: Share, text: t('pwa.iosStep1') },
      { icon: SquarePlus, text: t('pwa.iosStep2') },
      { icon: Check, text: t('pwa.iosStep3') },
    ]
  }
  if (guideKind.value === 'android') {
    return [
      { icon: MoreVertical, text: t('pwa.androidStep1') },
      { icon: Download, text: t('pwa.androidStep2') },
      { icon: Check, text: t('pwa.androidStep3') },
    ]
  }
  return [
    { icon: MoreVertical, text: t('pwa.inAppStep1') },
    { icon: Globe, text: isIos.value ? t('pwa.inAppStep2Ios') : t('pwa.inAppStep2Android') },
    { icon: MousePointerClick, text: t('pwa.inAppStep3') },
  ]
})

// Android: Telegram/Instagram ichidan sahifani to'g'ridan-to'g'ri Chrome'da ochish
const chromeIntent = computed(() => {
  const { host, pathname, search } = window.location
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`
})

const copied = ref(false)
async function copyLink() {
  const url = window.location.href
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    // Eski / cheklangan WebView: vaqtinchalik textarea orqali
    const ta = document.createElement('textarea')
    ta.value = url
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = true
}
watch(guideOpen, (open) => { if (!open) copied.value = false })
</script>
