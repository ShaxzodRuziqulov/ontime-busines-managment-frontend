<template>
  <!-- Faqat mantiqan kerak bo'lganda: telefon bor, navbat hali kelmagan va faol (kutilmoqda/tasdiqlangan) -->
  <button
    v-if="applicable"
    type="button"
    :title="label"
    :aria-label="label"
    :disabled="sending"
    class="sms-btn relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-60"
    :class="SMS_REMINDERS_ENABLED
      ? 'border-primary-200 bg-primary-50 text-primary-600 hover:bg-primary-100'
      : 'border-slate-200 text-slate-400 hover:bg-slate-100'"
    @click.stop="onClick"
  >
    <Loader2 v-if="sending" class="h-3.5 w-3.5 animate-spin" />
    <MessageSquareText v-else class="h-3.5 w-3.5" />
    <!-- "Tez orada" belgisi -->
    <span
      v-if="!SMS_REMINDERS_ENABLED"
      class="sms-dot absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white"
    />
  </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Loader2, MessageSquareText } from 'lucide-vue-next'
import { SMS_REMINDERS_ENABLED } from '@/config/features'
import { remindersApi } from '@/api/reminders'
import { useToast } from '@/composables/useToast'
import type { BookingStatus } from '@/types'

const props = defineProps<{
  booking: { id: string; status: BookingStatus; startAt: string; customerPhone?: string | null }
}>()

const { t } = useI18n()
const toast = useToast()
const sending = ref(false)

const applicable = computed(
  () =>
    !!props.booking.customerPhone?.trim() &&
    (props.booking.status === 'PENDING' || props.booking.status === 'CONFIRMED') &&
    new Date(props.booking.startAt).getTime() > Date.now(),
)

const label = computed(() => (SMS_REMINDERS_ENABLED ? t('sms.send') : `${t('sms.send')} — ${t('sms.soon')}`))

async function onClick() {
  if (!SMS_REMINDERS_ENABLED) {
    toast.info(t('sms.soonHint'))
    return
  }
  sending.value = true
  try {
    await remindersApi.sendSms(props.booking.id)
    toast.success(t('sms.sent'))
  } catch {
    toast.error(t('sms.sendError'))
  } finally {
    sending.value = false
  }
}
</script>
