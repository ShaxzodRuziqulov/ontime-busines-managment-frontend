<template>
  <!-- Admin rad etgan: sababi va tuzatish havolasi -->
  <div
      v-if="!authStore.isAdmin && isRejected"
      role="alert"
      class="bg-red-600 text-white px-4 sm:px-6 py-3 flex flex-wrap items-start gap-x-3 gap-y-2 flex-shrink-0"
  >
    <ShieldAlert class="w-5 h-5 flex-shrink-0 mt-0.5" />
    <div class="min-w-0 flex-1 basis-[calc(100%-2rem)] sm:basis-0 text-sm">
      <p class="font-semibold">{{ t('review.rejectedTitle') }}</p>
      <p class="mt-0.5 text-red-50 break-words">
        <span class="font-medium">{{ t('review.reason') }}:</span> {{ reviewNote }}
      </p>
    </div>
    <RouterLink
        to="/business"
        class="ml-8 sm:ml-0 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap"
    >
      {{ t('review.fix') }}
    </RouterLink>
  </div>

  <!-- Admin tekshiruvida -->
  <div
      v-else-if="!authStore.isAdmin && isPendingReview"
      class="bg-blue-600 text-white px-4 sm:px-6 py-3 flex items-start gap-3 flex-shrink-0"
  >
    <Hourglass class="w-5 h-5 flex-shrink-0 mt-0.5" />
    <div class="text-sm">
      <p class="font-semibold">{{ t('review.pendingTitle') }}</p>
      <p class="mt-0.5 text-blue-50">{{ t('review.pendingDesc') }}</p>
    </div>
  </div>

  <!-- Expired / Read-only Banner: muddat o'tishi bilan darhol ko'rinadi
       (status hali TRIAL bo'lsa ham, accessAllowed=false bo'lsa) -->
  <div
      v-else-if="!authStore.isAdmin && businessStore.isReadOnly"
      class="bg-red-600 text-white px-6 py-3 flex items-center gap-3 flex-shrink-0"
  >
    <AlertTriangle class="w-5 h-5 flex-shrink-0" />
    <p class="text-sm font-medium">
      {{ t('trial.expired') }}
    </p>
  </div>

  <!-- Trial Banner: faqat hali funksional (accessAllowed=true) trial uchun -->
  <div
      v-else-if="!authStore.isAdmin && businessStore.isTrial && businessStore.trialDaysLeft <= 5"
      class="bg-amber-500 text-white px-6 py-3 flex items-center gap-3 flex-shrink-0"
  >
    <Clock class="w-5 h-5 flex-shrink-0" />
    <p class="text-sm font-medium">
      {{ t('trial.daysLeft', { days: businessStore.trialDaysLeft }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, Clock, Hourglass, ShieldAlert } from 'lucide-vue-next'
import { useBusinessStore } from '@/stores/business'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const businessStore = useBusinessStore()
const authStore = useAuthStore()

// Admin tekshiruvi: rad etilganda biznes qoralama (DRAFT/SUSPENDED) holatiga qaytadi va sababi reviewNote'da bo'ladi
const reviewNote = computed(() => businessStore.business?.reviewNote?.trim() || '')
const isRejected = computed(() => {
  const status = businessStore.business?.status
  return !!reviewNote.value && (status === 'DRAFT' || status === 'SUSPENDED')
})
const isPendingReview = computed(() => businessStore.business?.status === 'PENDING_REVIEW')
</script>
