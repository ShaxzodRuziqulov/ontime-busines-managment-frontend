<template>
  <ConfirmModal
    :title="t(`bookings.confirmStatus.${status}.title`)"
    :message="t(`bookings.confirmStatus.${status}.message`)"
    :confirm-label="t(`bookings.confirmStatus.${status}.action`)"
    :variant="status === 'NO_SHOW' ? 'warning' : 'danger'"
    icon="warning"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  />
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ConfirmModal from './ConfirmModal.vue'
import type { BookingStatus } from '@/types'

defineProps<{ status: BookingStatus }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()
const { t } = useI18n()
</script>
