<template>
  <!-- Vaqt ustunidagi "hozir" yorlig'i -->
  <div
    v-if="top !== null && variant === 'label'"
    class="absolute left-3 z-40 pointer-events-none"
    :style="{ top: `${top}px` }"
  >
    <div class="w-16 h-0 flex justify-center">
      <div
        class="relative -translate-y-1/2 flex items-center rounded border border-rose-300 bg-rose-300/80 px-1.5 py-1.5 shadow-[0_2px_8px_rgba(244,63,94,0.25)]"
      >
        <span class="text-[11px] font-bold leading-none text-red-800 whitespace-nowrap">
          {{ label }}
        </span>
        <span
          class="absolute -right-1 top-1/2 w-2 h-2 -translate-y-1/2 rotate-45 bg-rose-300/80 border-r border-t border-rose-300"
        />
      </div>
    </div>
  </div>

  <!-- Jadval bo'ylab qizil chiziq -->
  <div
    v-else-if="top !== null"
    class="absolute inset-x-0 z-10 pointer-events-none"
    :style="{ top: `${top}px` }"
  >
    <div class="absolute left-16 right-0 top-0 border-t-2 border-red-500" />
  </div>
</template>

<script setup lang="ts">
// "Hozirgi vaqt" belgisi o'z taymeriga ega alohida komponent:
// har yangilanishda faqat shu kichik element qayta chiziladi, butun jadval emas.
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{
  variant: 'label' | 'line'
  isToday: boolean
  openMinutes: number
  closeMinutes: number
  pxPerMin: number
  topPad: number
}>()

const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined

const nowMinutes = computed(() => {
  const d = new Date(now.value)
  return d.getHours() * 60 + d.getMinutes()
})

const top = computed(() => {
  if (!props.isToday) return null
  const m = nowMinutes.value
  if (m < props.openMinutes || m > props.closeMinutes) return null
  return (m - props.openMinutes) * props.pxPerMin + props.topPad
})

const label = computed(() => {
  const m = nowMinutes.value
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
})

onMounted(() => {
  // Daqiqa aniqligi yetarli; 10 soniyada bir tekshiramiz (qiymat o'zgarmasa, hech narsa chizilmaydi)
  timer = setInterval(() => { now.value = Date.now() }, 10_000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>
