<template>
  <nav
      class="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
  >
    <div
        class="grid h-16 items-center pb-2"
        :style="{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }"
    >
      <RouterLink
          v-for="item in mainItems"
          :key="item.to"
          :to="item.to"
          class="flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[11px] font-medium transition-colors"
          :class="isActive(item.to) && !moreOpen ? 'text-primary-600' : 'text-slate-400'"
      >
        <component
            :is="item.icon"
            class="w-5 h-5"
            :class="isActive(item.to) && !moreOpen ? 'text-primary-600' : 'text-slate-400'"
        />
        <span class="w-full truncate text-center leading-none">{{ item.label }}</span>
      </RouterLink>

      <!-- Menyu: qo'shimcha sahifalar + til va fon -->
      <button
          type="button"
          aria-haspopup="dialog"
          :aria-expanded="moreOpen"
          :aria-label="menuHasUnread ? `${t('nav.menu')} — ${t('support.unreadAria', { n: supportUnreadCount })}` : undefined"
          class="flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[11px] font-medium transition-colors"
          :class="moreOpen || isMoreActive ? 'text-primary-600' : 'text-slate-400'"
          @click="moreOpen = !moreOpen"
      >
        <span class="relative">
          <Menu
              class="w-5 h-5"
              :class="moreOpen || isMoreActive ? 'text-primary-600' : 'text-slate-400'"
          />
          <!-- Support/Yordam'da yangi javob bor -->
          <span
              v-if="menuHasUnread"
              class="unread-dot absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"
          />
        </span>
        <span class="w-full truncate text-center leading-none">{{ t('nav.menu') }}</span>
      </button>
    </div>

    <div
        v-if="moreOpen"
        class="fixed inset-0 z-10 transition-all duration-300 bg-black/30"
        @click="moreOpen = false"
    />

    <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-2"
    >
      <div
          v-if="moreOpen"
          role="dialog"
          aria-modal="true"
          :aria-label="t('nav.menu')"
          class="absolute bottom-16 z-20 inset-x-0 max-h-[75vh] overflow-y-auto bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] rounded-t-2xl"
      >
        <RouterLink
            v-for="item in moreItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 px-5 py-3.5 text-sm font-medium text-slate-600 hover:bg-slate-100 border-b border-slate-100"
            active-class="text-primary-600 bg-primary-50"
            @click="moreOpen = false"
        >
          <component :is="item.icon" class="w-5 h-5" />
          <span class="flex-1">{{ item.label }}</span>
          <span
              v-if="isSupportItem(item) && supportUnreadCount > 0"
              class="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white"
              :aria-label="t('support.unreadAria', { n: supportUnreadCount })"
          >
            {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}
          </span>
        </RouterLink>

        <!-- Sozlamalar: til va fon -->
        <section class="px-5 pt-4 pb-5">
          <p class="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Globe class="h-3.5 w-3.5" /> {{ t('language.label') }}
          </p>
          <div class="grid grid-cols-2 gap-2">
            <button
                v-for="loc in SUPPORTED_LOCALES"
                :key="loc.code"
                type="button"
                :aria-pressed="loc.code === locale"
                class="flex h-11 items-center justify-between rounded-xl border px-3 text-sm font-medium transition-colors"
                :class="loc.code === locale
                  ? 'border-primary-500 bg-primary-50 text-primary-600'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'"
                @click="setLocale(loc.code)"
            >
              {{ loc.label }}
              <Check v-if="loc.code === locale" class="h-4 w-4" />
            </button>
          </div>

          <p class="mt-5 mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Palette class="h-3.5 w-3.5" /> {{ t('common.theme') }}
          </p>
          <div class="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
                v-for="opt in themeOptions"
                :key="String(opt.dark)"
                type="button"
                :aria-pressed="darkMode === opt.dark"
                class="flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition"
                :class="darkMode === opt.dark ? 'theme-opt-active bg-white text-slate-900 shadow-sm' : 'text-slate-500'"
                @click="setDarkMode(opt.dark)"
            >
              <component :is="opt.icon" class="h-4 w-4" />
              {{ opt.label }}
            </button>
          </div>
        </section>
      </div>
    </Transition>
  </nav>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  ShieldCheck,
  Users,
  Building2,
  ClipboardList,
  LifeBuoy,
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  Briefcase,
  UserRound,
  AlarmClock,
  Star,
  House,
  CircleHelp,
  Menu,
  Globe,
  Check,
  Palette,
  Sun,
  Moon,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n'
import { useTheme } from '@/composables/useTheme'
import { supportUnreadCount } from '@/composables/useSupportUnread'

const { t, locale } = useI18n()
const authStore = useAuthStore()
const route = useRoute()
const { darkMode, setDarkMode } = useTheme()
const moreOpen = ref(false)

interface NavItem {
  label: string
  to: string
  icon: any
}

/* ------------------------------------------------------------- Admin */
const adminMain = computed<NavItem[]>(() => [
  { label: t('nav.control'), to: '/admin', icon: ShieldCheck },
  { label: t('nav.users'), to: '/admin/users', icon: Users },
  { label: t('nav.businesses'), to: '/admin/businesses', icon: Building2 },
  { label: t('nav.audit'), to: '/admin/audit', icon: ClipboardList },
])
const adminMore = computed<NavItem[]>(() => [
  { label: t('nav.support'), to: '/admin/support', icon: LifeBuoy },
])

/* ---------------------------------------------------------- Business */
const businessMain = computed<NavItem[]>(() => [
  { label: t('nav.home'), to: '/', icon: LayoutDashboard },
  { label: t('nav.bookings'), to: '/bookings', icon: CalendarCheck },
  { label: t('nav.schedule'), to: '/schedule', icon: CalendarDays },
  { label: t('nav.services'), to: '/services', icon: Briefcase },
])
const businessMore = computed<NavItem[]>(() => [
  { label: t('nav.staff'), to: '/staff', icon: Users },
  { label: t('nav.customers'), to: '/customers', icon: UserRound },
  { label: t('nav.hours'), to: '/hours', icon: AlarmClock },
  { label: t('nav.business'), to: '/business', icon: Building2 },
  { label: t('nav.reviews'), to: '/reviews', icon: Star },
  { label: t('common.help'), to: '/help', icon: CircleHelp },
])

/* ------------------------------------------------------------- Staff */
const staffMain = computed<NavItem[]>(() => [
  { label: t('nav.home'), to: '/staff-portal', icon: House },
  { label: t('nav.schedule'), to: '/staff-portal/schedule', icon: CalendarDays },
])
const staffMore = computed<NavItem[]>(() => [
  { label: t('common.help'), to: '/help', icon: CircleHelp },
])

/* ------------------------------------------------------ Rolga qarab tanlash */
const mainItems = computed<NavItem[]>(() => {
  if (authStore.isAdmin) return adminMain.value
  if (authStore.isStaff && !authStore.canManageBusiness) return staffMain.value
  return businessMain.value
})

const moreItems = computed<NavItem[]>(() => {
  if (authStore.isAdmin) return adminMore.value
  if (authStore.isStaff && !authStore.canManageBusiness) return staffMore.value
  return businessMore.value
})

// "Menyu" har doim bor (ichida til va fon), shuning uchun +1 ustun
const columnCount = computed(() => Math.min(mainItems.value.length + 1, 5))

const isMoreActive = computed(() =>
    moreItems.value.some((item) => isActive(item.to))
)

const themeOptions = computed(() => [
  { dark: false, label: t('common.themeLight'), icon: Sun },
  { dark: true, label: t('common.themeDark'), icon: Moon },
])

// Support (admin) va Yordam (biznes/xodim) sahifalari — yangi javob belgisi shu qatorda
const SUPPORT_PATHS = ['/admin/support', '/help']
function isSupportItem(item: NavItem) {
  return SUPPORT_PATHS.includes(item.to)
}
const menuHasUnread = computed(() => supportUnreadCount.value > 0 && moreItems.value.some(isSupportItem))

function isActive(path: string) {
  if (path === '/' || path === '/admin' || path === '/staff-portal') {
    return route.path === path
  }
  return route.path.startsWith(path)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') moreOpen.value = false
}

watch(moreOpen, (open) => {
  if (open) document.addEventListener('keydown', onKeydown)
  else document.removeEventListener('keydown', onKeydown)
})

// Boshqa sahifaga o'tilganda menyu yopiladi
watch(() => route.fullPath, () => { moreOpen.value = false })

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>
