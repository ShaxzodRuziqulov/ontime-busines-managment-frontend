<template>
  <aside
    :class="[
      'fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
      open ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <!-- Logo -->
    <div class="flex items-center justify-between h-16 px-6 border-b border-slate-700/50">
      <AppLogo label="OnTime" size="sm" />
      <button
        :aria-label="t('common.close')"
        class="lg:hidden text-slate-400 hover:text-white transition-colors"
        @click="$emit('close')"
      >
        <X class="w-5 h-5" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
      <!-- Admin navigation -->
      <template v-if="authStore.isAdmin">
        <div class="px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          {{ t('nav.adminGroup') }}
        </div>
        <RouterLink
          v-for="item in adminNavItems"
          :key="item.to"
          :to="item.to"
          @click="$emit('close')"
          :class="[
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
            isActive(item.to)
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800',
          ]"
        >
          <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
          <span class="flex-1">{{ item.name }}</span>
          <span
            v-if="item.badge && item.badge() > 0"
            :class="['min-w-[20px] h-5 px-1.5 rounded-full text-white text-xs font-bold flex items-center justify-center', item.badgeClass ?? 'bg-amber-500']"
          >
            {{ item.badge() }}
          </span>
        </RouterLink>
      </template>

      <!-- Staff portal navigation -->
      <template v-else-if="authStore.isStaff && !authStore.canManageBusiness">
        <div class="px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          {{ t('nav.staffGroup') }}
        </div>
        <RouterLink
          v-for="item in staffNavItems"
          :key="item.to"
          :to="item.to"
          @click="$emit('close')"
          :class="[
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
            isActive(item.to)
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800',
          ]"
        >
          <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
          {{ item.name }}
        </RouterLink>
      </template>

      <!-- Business owner / manager navigation -->
      <template v-else>
        <RouterLink
          v-for="item in businessNavItems"
          :key="item.to"
          :to="item.to"
          @click="$emit('close')"
          :class="[
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
            isActive(item.to)
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800',
          ]"
        >
          <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
          {{ item.name }}
        </RouterLink>
      </template>
    </nav>

    <!-- Footer -->
    <div class="px-3 py-3 border-t border-slate-700/50">
      <RouterLink
          v-if="!authStore.isAdmin"
        to="/help"
        @click="$emit('close')"
        :class="[
          'mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive('/help') ? 'bg-primary-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white',
        ]"
      >
        <CircleHelp class="h-5 w-5" />
        <span class="flex-1">{{ t('common.help') }}</span>
        <!-- Operator javob yozgan -->
        <span
          v-if="supportUnreadCount > 0"
          class="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center"
          :aria-label="t('support.unreadAria', { n: supportUnreadCount })"
        >
          {{ supportUnreadCount > 99 ? '99+' : supportUnreadCount }}
        </span>
      </RouterLink>
      <div class="px-3 py-2 text-xs text-slate-500">
        {{ t('footer.version') }}
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  Users,
  UserRound,
  Building2,
  Star,
  X,
  ShieldCheck,
  AlarmClock,
  ClipboardList,
  House,
  Briefcase,
  CircleHelp,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAdminStore } from '@/stores/admin'
import AppLogo from '@/components/common/AppLogo.vue'
import { supportUnreadCount } from '@/composables/useSupportUnread'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()

const { t } = useI18n()
const route = useRoute()
const authStore = useAuthStore()
const adminStore = useAdminStore()

const businessNavItems = computed(() => [
  { name: t('nav.dashboard'), to: '/', icon: LayoutDashboard },
  { name: t('nav.bookings'), to: '/bookings', icon: CalendarCheck },
  { name: t('nav.schedule'), to: '/schedule', icon: CalendarDays },
  { name: t('nav.services'), to: '/services', icon: Briefcase },
  { name: t('nav.staff'), to: '/staff', icon: Users },
  { name: t('nav.customers'), to: '/customers', icon: UserRound },
  { name: t('nav.hours'), to: '/hours', icon: AlarmClock },
  { name: t('nav.business'), to: '/business', icon: Building2 },
  { name: t('nav.reviews'), to: '/reviews', icon: Star },
])

const staffNavItems = computed(() => [
  { name: t('nav.home'), to: '/staff-portal', icon: House },
  { name: t('nav.schedule'), to: '/staff-portal/schedule', icon: CalendarDays },
])

const adminNavItems = computed(() => [
  { name: t('nav.control'), to: '/admin', icon: ShieldCheck, badge: null as null | (() => number), badgeClass: undefined as string | undefined },
  { name: t('nav.users'), to: '/admin/users', icon: Users, badge: null },
  {
    name: t('nav.businesses'),
    to: '/admin/businesses',
    icon: Building2,
    badge: () => adminStore.pendingReviewCount,
  },
  { name: t('nav.audit'), to: '/admin/audit', icon: ClipboardList, badge: null },
  // Foydalanuvchilardan yangi xabar — qizil (navbatdagi tekshiruvdan farqli)
  { name: t('nav.support'), to: '/admin/support', icon: CircleHelp, badge: () => supportUnreadCount.value, badgeClass: 'bg-red-500' },
])

function isActive(path: string) {
  if (path === '/' || path === '/admin' || path === '/staff-portal') return route.path === path
  return route.path.startsWith(path)
}

onMounted(() => {
  if (authStore.isAdmin) {
    adminStore.fetchBusinesses()
  }
})
</script>
