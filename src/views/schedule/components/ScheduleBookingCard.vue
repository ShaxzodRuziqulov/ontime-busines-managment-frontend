<template>
  <button
    class="absolute flex border-t-2 border-gray-100 items-center rounded-md text-left text-xs shadow-sm transition-all overflow-hidden hover:z-30 hover:shadow-md"
    :class="[bookingStatusBlockColors[booking.status], problem ? 'px-1' : 'px-2']"
    :style="itemStyle"
    :title="problem ? `${bookingCustomerName(booking)} — ${bookingStatusLabels[booking.status]}` : ''"
    @click="emit('select', booking)"
  >
    <span v-if="!problem" class="flex w-full flex-col text-xs gap-1">
      <span class="font-medium break-words">
        {{ bookingCustomerName(booking) }}
      </span>
      <span class="flex gap-1 justify-between w-full items-center text-xs">
        <span v-if="booking.offeredServiceName" class="break-words opacity-90 text-xs w-full">
          {{ booking.offeredServiceName }}
        </span>
        <span class="text-[12px] w-full justify-end flex">
          {{ formatClock(booking.startAt) }}-{{ formatClock(booking.endAt) }}
        </span>
      </span>
    </span>
    <span v-else class="w-full h-full flex items-center justify-center text-[10px]">✕</span>
  </button>
</template>

<script setup lang="ts">
// Jadvaldagi bitta navbat kartasi. Alohida komponent bo'lgani uchun ota (jadval) qayta chizilganda
// (sichqoncha harakati, modal ochilishi va h.k.) props o'zgarmagan kartalar qayta chizilmaydi.
import { bookingStatusBlockColors, bookingStatusLabels } from '@/utils/bookingStatus'
import { bookingCustomerName } from '@/utils/names'
import { formatClock } from '@/utils/timeFormat'
import type { Booking } from '@/types'

defineProps<{
  booking: Booking
  itemStyle: Record<string, string>
  problem: boolean
}>()

const emit = defineEmits<{ select: [booking: Booking] }>()
</script>
