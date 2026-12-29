<template>
  <div class="space-y-6 lg:p-0 p-4">
    <!-- Header -->
    <div class="flex items-center gap-4 flex-wrap">
      <div class="w-14 h-14 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center flex-shrink-0">
        <CalendarDays class="w-5 h-5" />
      </div>
      <div>
        <h2 class="text-2xl font-bold text-slate-800">{{ t('schedule.title') }}</h2>
        <p class="text-slate-500 text-sm flex items-center gap-1.5">
          <User class="w-3.5 h-3.5" />
          {{ personName(profile, '...') }}
        </p>
      </div>
      <button
        v-if="profile"
        class="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors flex-shrink-0"
        @click="showNewBooking = true"
      >
        <Plus class="w-4 h-4" />
        <span class="hidden sm:inline">{{ t('booking.newBooking') }}</span>
      </button>
    </div>
    <div class="flex flex-col-reverse sm:flex-col-reverse md:flex-col-reverse lg:flex-row sm:items-center justify-between flex-wrap lg:flex-nowrap gap-4 mb-6">
      <div
          class="flex w-full flex-wrap items-center justify-center gap-1 text-xs font-semibold text-gray-600 lg:w-auto lg:justify-start"
      >
        <button
            v-for="tab in filterButtons"
            :key="tab.value"
            type="button"
            :aria-pressed="activeFilter === tab.value"
            :class="activeFilter === tab.value ? tab.color : 'bg-white'"
            class="flex border border-gray-200 transition-all duration-200 text-slate-700 px-2 py-1 rounded-lg items-center gap-1"
            @click="activeFilter = tab.value"
        >
          <span v-if="tab.activeColor" class="relative flex h-2 w-2 shrink-0">
            <span
                v-if="presentStatuses.has(tab.value)"
                :class="tab.activeColor"
                class="absolute inline-flex h-full w-full rounded-full opacity-75 motion-safe:animate-ping"
            />
            <span
                :class="[tab.activeColor, !presentStatuses.has(tab.value) && 'opacity-30']"
                class="relative inline-flex h-2 w-2 rounded-full transition-opacity duration-300"
            />
          </span>
          {{ tab.label }}
        </button>
        <div class="flex text-slate-400 text-sm font-medium ml-2 gap-1">
          {{ t('schedule.total') }}
          <span class="text-slate-700 border-b border-gray-400 inline-block">
            {{ t('schedule.bookingsCount', { n: visibleBookings.length }) }}
          </span>
        </div>
      </div>
      <div class="flex w-full max-w-lg items-center justify-between gap-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
        <button
            class="shrink-0 p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            @click="shiftDay(-1)"
        >
          <ChevronLeft class="w-5 h-5" />
        </button>

        <div class="flex min-w-0 items-center gap-2">
          <label
              class="relative flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-3 pr-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-primary-300 hover:bg-primary-50 focus-within:ring-2 focus-within:ring-primary-500"
              :title="t('schedule.pickDate')"
              @click.prevent="openDatePicker"
          >
            <CalendarDays class="h-4 w-4 shrink-0 text-primary-600" />
            <span class="truncate capitalize">{{ dateLabel }}</span>
            <ChevronDown class="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
                ref="dateInput"
                type="date"
                :value="selectedDate"
                :aria-label="t('schedule.pickDate')"
                class="pointer-events-none absolute inset-0 h-full w-full opacity-0"
                @change="onDatePicked"
            />
          </label>
          <button
              v-if="!isToday"
              class="shrink-0 text-xs text-white px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700"
              :title="t('schedule.backToToday')"
              @click="selectedDate = todayIso()"
          >
            <span class="sm:hidden">{{ t('common.today') }}</span>
            <span class="hidden sm:inline">{{ t('schedule.backToToday') }}</span>
          </button>
          <span v-else class="shrink-0 text-xs text-slate-400">{{ t('common.today') }}</span>
        </div>

        <button
            class="shrink-0 p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            @click="shiftDay(1)"
        >
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>
    </div>

    <div v-if="loading" class="bg-white rounded-2xl border border-slate-100 p-10 text-center">
      <div class="animate-pulse text-slate-300">{{ t('common.loading') }}</div>
    </div>

    <div v-else-if="dayClosed" class="bg-white rounded-2xl border border-slate-100 p-10 text-center">
      <CalendarX class="w-10 h-10 text-slate-200 mx-auto mb-3" />
      <p class="text-slate-500 text-sm">{{ t('booking.dayClosed') }}</p>
    </div>
    <div v-else class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div v-if="visibleBookings.length === 0" class="text-center py-6 text-sm text-slate-400">
        {{ t('schedule.noBookingsDay') }}
      </div>
      <div v-else class="relative flex" :style="{ height: gridHeight + 'px' }">
        <div class="relative w-16 flex-shrink-0 border-r border-slate-100 bg-slate-100">
          <span
              v-for="slot in timeSlots"
              :key="slot.label"
              class="absolute border-t border-slate-200 pointer-events-none w-full font-bold text-[11px] px-5 py-2 flex items-center justify-center text-slate-400"
              :style="{ top: slot.top + 'px' }"
          >
            {{ slot.label }}
          </span>
          <ScheduleNowMarker variant="label" v-bind="nowMarkerProps" />
        </div>
        <div class="relative z-10 flex-1">
          <div
              v-for="slot in timeSlots"
              :key="slot.label"
              class="absolute left-0 right-0 border-t border-slate-100 pointer-events-none"
              :style="{ top: slot.top + 'px' }"
          />
          <button
              v-for="item in dayLayout"
              :key="item.booking.id"
              type="button"
              class="absolute flex flex-col justify-start gap-0.5 border-t-2 border-gray-100 text-left cursor-pointer rounded-md px-2 py-1 overflow-hidden shadow-sm transition-all hover:z-30 hover:shadow-md"
              :class="bookingStatusBlockColors[item.booking.status] ?? 'bg-slate-50 text-slate-600'"
              :style="item.style"
              :title="`${bookingCustomerName(item.booking)} — ${bookingStatusLabels[item.booking.status]}`"
              @click="selectedBooking = item.booking"
          >
            <span class="w-full truncate text-xs font-medium leading-tight">
              {{ bookingCustomerName(item.booking) }}
            </span>
            <span class="w-full truncate text-[11px] leading-tight opacity-90">
              {{ timeLabel(item.booking.startAt) }}–{{ timeLabel(item.booking.endAt) }}<span v-if="item.booking.offeredServiceName"> · {{ item.booking.offeredServiceName }}</span>
            </span>
          </button>
        </div>
        <ScheduleNowMarker variant="line" v-bind="nowMarkerProps" />
      </div>

    </div>
    <Teleport to="body" v-if="selectedBooking">
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm"
             @click="selectedBooking = null"
        />
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm z-10">
          <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 class="text-slate-800 flex items-center gap-2">
              <span
                  class="bg-indigo-200 flex font-semibold items-center justify-center w-10 h-10 text-indigo-600 rounded-full"
              >
                {{ getInitials(bookingCustomerName(selectedBooking)) }}
              </span>
              <span class="flex flex-col">
                <span class="font-semibold">
                {{ bookingCustomerName(selectedBooking) }}
                </span>
                <span
                    class="text-gray-400 text-xs"
                >
                  {{createdDate(selectedBooking.createdAt)}}
                </span>
              </span>
            </h3>
            <button
                class="p-1.5 border border-gray-200 rounded-lg text-slate-400 hover:bg-slate-100"
                @click="selectedBooking = null"
            >
              <XIcon class="w-4 h-4" />
            </button>
          </div>
          <div class="px-5 py-4 space-y-2 text-sm">
            <p class="flex items-center justify-between border-b border-dashed border-slate-300 pb-1">
              <span>{{ t('schedule.staffLabel') }}</span>
              {{ bookingStaffName(selectedBooking) }}
            </p>
            <p
                class="text-slate-600 border-b border-dashed border-slate-300 pb-1 flex items-center justify-between"
            >
              {{ t('schedule.phone') }}
              <span>{{ selectedBooking.customerPhone }}</span>
            </p>
            <p
                class="flex items-center justify-between border-b border-dashed border-slate-300 pb-1 text-slate-700"
            >
              {{ t('schedule.service') }}
              <span>{{ selectedBooking.offeredServiceName || '—' }}</span>
            </p>
            <p
                class="text-gray-600 border-b border-dashed border-slate-300 pb-1 flex items-center justify-between"
            >
              <span>{{ t('schedule.time') }}</span>
              <span>
                {{ formatTime(selectedBooking.startAt) }} — {{ formatTime(selectedBooking.endAt) }}
              </span>
            </p>
            <p
                class="flex text-gray-600 items-center justify-between border-b border-dashed border-slate-300 pb-1"
            >
              <span>{{ t('schedule.status') }}</span>
              <span
                  :class="['inline-block text-xs font-medium px-2.5 py-1 rounded-full',
                  bookingStatusBadgeColors[selectedBooking?.status]]"
              >
              {{ bookingStatusLabels[selectedBooking.status] }}
              </span>
            </p>
            <p
                class="flex text-gray-600 items-center justify-between border-b border-dashed border-slate-300 pb-1"
            >
              <span>{{ t('schedule.noteLabel') }}</span>
              <span class="max-w-[60%] text-right break-words">{{ selectedBooking.customerNote || '—' }}</span>
            </p>
          </div>
          <div v-if="nextBookingActions[selectedBooking?.status]?.length"
               class="flex flex-wrap gap-2 px-5 pb-5"
          >
            <button
                v-for="action in nextBookingActions[selectedBooking?.status]"
                :key="action.status"
                :disabled="updatingId === selectedBooking?.id"
                @click="changeStatus(action.status)"
                :class="['px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50',
                 action.cls]"
            >
              {{ action.label }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <NewBookingModal
      v-if="showNewBooking && profile"
      :business-id="profile.businessId"
      :staff-id="profile.id"
      :bookings="bookings"
      :initial-date="isPastDay ? todayIso() : selectedDate"
      @close="showNewBooking = false"
      @created="reloadBookings"
    />

    <BookingStatusConfirmModal
      v-if="confirmingStatus"
      :status="confirmingStatus"
      @confirm="resolveStatusConfirm(true)"
      @cancel="resolveStatusConfirm(false)"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ChevronLeft, ChevronRight, ChevronDown, Plus, CalendarDays, CalendarX, User, XIcon } from 'lucide-vue-next'
import { staffPortalApi } from '@/api/staffPortal'
import { businessHoursApi } from '@/api/businessHours'
import { useToast } from '@/composables/useToast'
import { bookingStatusLabels, bookingStatusBadgeColors, bookingStatusBlockColors, nextBookingActions } from '@/utils/bookingStatus'
import { todayIso, weekdayFromDate, toMinutes, minutesOfDay } from '@/utils/scheduling'
import { bookingCustomerName, bookingStaffName, personName } from '@/utils/names'
import NewBookingModal from './NewBookingModal.vue'
import ScheduleNowMarker from '@/views/schedule/components/ScheduleNowMarker.vue'
import type {StaffMember, Booking, BusinessHours, BookingStatus} from '@/types'
import { bookingsApi } from "@/api/bookings.ts";
import { useI18n } from 'vue-i18n'
import { dateLocale } from '@/i18n'
import { useBookingStatusConfirm } from '@/composables/useBookingStatusConfirm'
import BookingStatusConfirmModal from '@/components/common/BookingStatusConfirmModal.vue'
import { useLiveRefresh, useNewBookingNotifier } from '@/composables/useLiveRefresh'

const { confirmingStatus, askStatusConfirm, resolveStatusConfirm } = useBookingStatusConfirm()

const toast = useToast()
const { t } = useI18n()

const profile = ref<StaffMember | null>(null)
const bookings = ref<Booking[]>([])
const selectedBooking = ref<Booking | null>(null)
const hours = ref<BusinessHours[]>([])
const loading = ref(true)
const selectedDate = ref(todayIso())
const showNewBooking = ref(false)
const updatingId = ref<string | null>(null)

const PX_PER_MIN = 2
const SLOT_INTERVAL = 15

const dayHours = computed(() => {
  const wd = weekdayFromDate(selectedDate.value)
  return hours.value.find((h) => h.weekday === wd) ?? null
})
const dayClosed = computed(() => dayHours.value?.closed === true)

const openMinutes = computed(() => (dayHours.value?.opensAt ? toMinutes(dayHours.value.opensAt) : 9 * 60))
const closeMinutes = computed(() => (dayHours.value?.closesAt ? toMinutes(dayHours.value.closesAt) : 18 * 60))
const gridHeight = computed(() => Math.max((closeMinutes.value - openMinutes.value) * PX_PER_MIN, 100))

const timeSlots = computed(() => {
  const slots: { label: string; top: number }[] = []
  for (let m = openMinutes.value; m <= closeMinutes.value; m += SLOT_INTERVAL) {
    const h = Math.floor(m / 60)
    const mm = m % 60
    slots.push({ label: `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, top: (m - openMinutes.value) * PX_PER_MIN })
  }
  return slots
})

const dayBookings = computed(() =>
    bookings.value.filter(
        (b) =>
            b.startAt.slice(0, 10) === selectedDate.value,
        // &&
        // !['CANCELLED_BY_CUSTOMER', 'CANCELLED_BY_BUSINESS'].includes(b.status)
    ),
)

// ── Status filtri (biznes egasi jadvalidagi kabi) ──────────
type StatusFilter = 'all' | BookingStatus
const activeFilter = ref<StatusFilter>('all')

const filterButtons = computed<{ label: string; value: StatusFilter; activeColor?: string; color: string }[]>(() => [
  { label: t('schedule.all'), value: 'all', color: 'bg-gray-600 text-white border-gray-200' },
  { label: t('schedule.legendCustomer'), value: 'PENDING', activeColor: 'bg-amber-500', color: 'bg-amber-100 text-gray-600 border-amber-200' },
  { label: t('schedule.cancelledCustomer'), value: 'CANCELLED_BY_CUSTOMER', activeColor: 'bg-red-500', color: 'bg-red-100 text-red-600 border-red-500' },
  { label: t('schedule.cancelledStaff'), value: 'CANCELLED_BY_BUSINESS', activeColor: 'bg-red-400', color: 'bg-red-50 text-red-600 border-red-400' },
  { label: t('schedule.legendNoShow'), value: 'NO_SHOW', activeColor: 'bg-gray-400', color: 'bg-slate-200 text-slate-500 border-slate-300' },
  { label: t('schedule.legendConfirmed'), value: 'CONFIRMED', activeColor: 'bg-blue-400', color: 'bg-blue-100 text-blue-600 border-blue-300' },
  { label: t('schedule.legendInProgress'), value: 'IN_PROGRESS', activeColor: 'bg-indigo-500', color: 'bg-indigo-400 text-indigo-500 border-indigo-300' },
  { label: t('schedule.legendCompleted'), value: 'COMPLETED', activeColor: 'bg-emerald-500', color: 'bg-emerald-100 text-gray-600 border-emerald-500' },
])

// Tanlangan kunda uchraydigan statuslar (legend nuqtalarini "yoqish" uchun)
const presentStatuses = computed(() => new Set<string>(dayBookings.value.map((b) => b.status)))

// Jadvalda ko'rinadigan navbatlar: tanlangan kun + status filtri
const visibleBookings = computed(() =>
  activeFilter.value === 'all' ? dayBookings.value : dayBookings.value.filter((b) => b.status === activeFilter.value),
)

// Ro'yxatni bir-biri bilan to'qnashuvchi klasterlarga bo'lish
function clusterOverlaps(list: Booking[]): Booking[][] {
  const sorted = list.slice().sort((a, b) => minutesOfDay(a.startAt) - minutesOfDay(b.startAt))
  const clusters: Booking[][] = []
  let current: Booking[] = []
  let currentEnd = -Infinity
  for (const b of sorted) {
    const start = minutesOfDay(b.startAt)
    if (current.length && start < currentEnd) {
      current.push(b)
      currentEnd = Math.max(currentEnd, minutesOfDay(b.endAt))
    } else {
      if (current.length) clusters.push(current)
      current = [b]
      currentEnd = minutesOfDay(b.endAt)
    }
  }
  if (current.length) clusters.push(current)
  return clusters
}

// Barcha bronlarni (statusidan qat'iy nazar) to'qnashsa yonma-yon taqsimlash
function assignColumns(list: Booking[]) {
  const result = new Map<string, { col: number; cols: number }>()
  for (const cluster of clusterOverlaps(list)) {
    const colEnds: number[] = []
    const assigned: { b: Booking; col: number }[] = []
    for (const b of cluster) {
      const start = minutesOfDay(b.startAt)
      let placed = false
      for (let c = 0; c < colEnds.length; c++) {
        if (colEnds[c] <= start) {
          colEnds[c] = minutesOfDay(b.endAt)
          assigned.push({ b, col: c })
          placed = true
          break
        }
      }
      if (!placed) {
        colEnds.push(minutesOfDay(b.endAt))
        assigned.push({ b, col: colEnds.length - 1 })
      }
    }
    const cols = colEnds.length
    for (const { b, col } of assigned) result.set(b.id, { col, cols })
  }
  return result
}

const dayLayout = computed(() => {
  const layout = assignColumns(visibleBookings.value)
  return visibleBookings.value.map((b) => {
    const { col, cols } = layout.get(b.id)!
    const widthPct = 100 / cols
    return {
      booking: b,
      style: {
        ...blockStyle(b),
        left: `calc(${col * widthPct}% + 2px)`,
        width: `calc(${widthPct}% - 4px)`,
        right: 'auto',
        zIndex: '20',
      },
    }
  })
})

function getInitials(name: string) {
  return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
}

const createdDate = (dateString: string) => {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  const hour = date.getHours().toString().padStart(2, '0');
  const time = `${hour}:${date.getMinutes().toString().padStart(2, '0')}`
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();

  return `${year}.${month}.${day}, ${time}`;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' })
}

function blockStyle(booking: Booking) {
  const start = minutesOfDay(booking.startAt)
  const end = minutesOfDay(booking.endAt)
  const top = Math.max((start - openMinutes.value) * PX_PER_MIN, 0)
  const height = Math.max((end - start) * PX_PER_MIN, 34)
  return { top: `${top}px`, height: `${height}px` }
}

// ── Hozirgi vaqt belgisi (biznes egasi jadvalidagi komponent; o'z taymeri bor) ──
const isToday = computed(() => selectedDate.value === todayIso())
const nowMarkerProps = computed(() => ({
  isToday: isToday.value,
  openMinutes: openMinutes.value,
  closeMinutes: closeMinutes.value,
  pxPerMin: PX_PER_MIN,
  topPad: 0,
}))

// ── Sana navigatsiyasi ──────────────────────────────────────
function shiftDay(delta: number) {
  const d = new Date(selectedDate.value + 'T00:00:00')
  d.setDate(d.getDate() + delta)
  selectedDate.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const isPastDay = computed(() => selectedDate.value < todayIso())

// "Ju, 25.12.2026" — barcha tillarda bir xil (uz uchun brauzer oy nomlarini bilmaydi)
const dateLabel = computed(() => {
  const [y, m, d] = selectedDate.value.split('-')
  if (!y || !m || !d) return selectedDate.value
  return `${t(`weekdaysShort.${weekdayFromDate(selectedDate.value)}`)}, ${d}.${m}.${y}`
})

const dateInput = ref<HTMLInputElement | null>(null)
function openDatePicker() {
  const el = dateInput.value
  if (!el) return
  try {
    el.showPicker()
  } catch {
    el.focus()
    el.click()
  }
}
function onDatePicked(e: Event) {
  const v = (e.target as HTMLInputElement).value
  if (v) selectedDate.value = v // tozalab yuborilsa — oldingi sana qoladi
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' })
}

async function reloadBookings() {
  try {
    const { data } = await staffPortalApi.myBookings()
    bookings.value = data
  } catch {
    /* jim */
  }
}

async function changeStatus(status: BookingStatus) {
  if (!selectedBooking.value) return
  const booking = selectedBooking.value
  if (!(await askStatusConfirm(status))) return
  updatingId.value = booking.id
  try {
    await bookingsApi.update(booking.id, { status })
    booking.status = status
    toast.success(t(`bookings.statusChanged.${status}`))
  } catch (e) {
    const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
    toast.error(msg || t('common.statusUpdateError'))
  } finally {
    updatingId.value = null
  }
}

onMounted(async () => {
  try {
    const profileRes = await staffPortalApi.myProfile()
    profile.value = profileRes.data
    const [bookingsRes, hoursRes] = await Promise.all([
      staffPortalApi.myBookings(),
      businessHoursApi.getAll(profileRes.data.businessId),
    ])
    bookings.value = bookingsRes.data
    hours.value = hoursRes.data
  } catch {
    toast.error(t('common.loadError'))
  } finally {
    loading.value = false
  }
})

// Mijoz tomonda olingan navbatlar F5'siz ko'rinishi uchun jadval jimgina yangilanadi
const notifyNewBookings = useNewBookingNotifier()
useLiveRefresh(
  async () => {
    const { data } = await staffPortalApi.myBookings()
    notifyNewBookings(bookings.value, data)
    bookings.value = data
  },
  () => loading.value || showNewBooking.value || !!selectedBooking.value
    || !!updatingId.value || !!confirmingStatus.value,
)
</script>
