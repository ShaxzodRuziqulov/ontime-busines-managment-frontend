<template>
  <Teleport to="body">
    <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0"
    >
      <div
          v-if="iosGuideOpen"
          class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4"
          @click.self="closeIosGuide"
      >
        <div
            role="dialog"
            aria-modal="true"
            :aria-label="t('pwa.iosTitle')"
            class="w-full max-w-sm rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl dark:bg-slate-800"
        >
          <div class="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden dark:bg-slate-600" />

          <div class="flex items-center gap-3">
            <img src="/apple-touch-icon-180.png" alt="" class="h-12 w-12 rounded-xl shadow-sm" />
            <div class="min-w-0">
              <h2 class="text-base font-black text-slate-900 dark:text-white">{{ t('pwa.iosTitle') }}</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ t('pwa.iosSubtitle') }}</p>
            </div>
          </div>

          <ol class="mt-5 space-y-3">
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <!-- iOS "Ulashish" belgisi -->
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </span>
              <p class="text-sm text-slate-700 dark:text-slate-200">
                <span class="font-bold">1.</span> {{ t('pwa.iosStep1') }}
              </p>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <!-- "Ekranga qo'shish" belgisi -->
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                  <path stroke-linecap="round" d="M12 8v8M8 12h8" />
                </svg>
              </span>
              <p class="text-sm text-slate-700 dark:text-slate-200">
                <span class="font-bold">2.</span> {{ t('pwa.iosStep2') }}
              </p>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <p class="text-sm text-slate-700 dark:text-slate-200">
                <span class="font-bold">3.</span> {{ t('pwa.iosStep3') }}
              </p>
            </li>
          </ol>

          <p class="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
            {{ t('pwa.iosNote') }}
          </p>

          <button
              type="button"
              class="mt-4 w-full cursor-pointer rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
              @click="closeIosGuide"
          >
            {{ t('pwa.iosOk') }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePwaInstall } from '@/composables/usePwaInstall'

const { t } = useI18n()
const { iosGuideOpen, closeIosGuide } = usePwaInstall()
</script>
