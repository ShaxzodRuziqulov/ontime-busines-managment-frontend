<template>
  <header class="h-16 bg-slate-700 border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
    <!-- Left -->
    <div class="flex items-center gap-3">
      <AppLogo class="lg:hidden" label="OnTime" size="sm" />
<!--      <button-->
<!--        aria-label="Menyu"-->
<!--        class="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-slate-100 transition-colors"-->
<!--        @click="$emit('toggleSidebar')"-->
<!--      >-->
<!--        <Menu class="w-5 h-5" />-->
<!--      </button>-->

      <!-- Business badge (non-admin) -->
      <div
          v-if="!authStore.isAdmin && businessStore.business"
          class="flex items-center gap-2"
      >
        <span class="font-semibold text-slate-200 text-sm hidden sm:block">
          {{ businessStore.business.name }}
        </span>
        <span
            :class="['text-xs px-2 py-0.5 rounded-full font-medium',
             getStatusColor(businessStore.business.status)
             ]"
        >
          {{ getStatusLabel(businessStore.business.status) }}
        </span>
      </div>
    </div>

    <!-- Right -->
    <div class="flex items-center gap-2">
      <!-- Global search trigger (admin only) -->
      <button
        v-if="authStore.isAdmin"
        @click="searchOpen = true"
        class="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600 transition-colors text-sm bg-white"
      >
        <Search class="w-4 h-4" />
        <span>{{ t('common.search') }}</span>
        <kbd class="ml-2 text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </button>
      <!-- Mobile search icon -->
      <button
        v-if="authStore.isAdmin"
        @click="searchOpen = true"
        class="sm:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
      >
        <Search class="w-5 h-5" />
      </button>

      <!-- Language switcher -->
      <LanguageSwitcher />

      <button
        type="button"
        :aria-label="darkMode ? t('common.lightMode') : t('common.darkMode')"
        :title="darkMode ? t('common.lightMode') : t('common.darkMode')"
        class="p-2 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
        @click="toggleTheme"
      >
        <Sun v-if="darkMode" class="w-5 h-5" />
        <Moon v-else class="w-5 h-5" />
      </button>

      <!-- User dropdown -->
      <div class="relative profile-dropdown">
        <button
          class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          @click="dropdownOpen = !dropdownOpen"
        >
          <span class="w-7 h-7 rounded-full overflow-hidden flex-shrink-0">
            <img
              v-if="mediaUrl(authStore.user?.avatarUrl)"
              :src="mediaUrl(authStore.user?.avatarUrl)!"
              class="w-full h-full object-cover"
              alt="avatar"
            />
            <span v-else class="w-full h-full bg-primary-600 flex items-center justify-center">
              <User class="w-4 h-4 text-white" />
            </span>
          </span>
          <span class="text-sm font-medium text-slate-200 hidden sm:block">
            {{ personName(authStore.user, authStore.user?.login) }}
          </span>
          <ChevronDown class="w-4 h-4 text-slate-400" />
        </button>

        <div
          v-if="dropdownOpen"
          class="absolute right-0 top-full mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50"
          @click.outside="dropdownOpen = false"
        >
          <RouterLink
            to="/profile"
            class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
            @click="dropdownOpen = false"
          >
            <UserCog class="w-4 h-4" />
            {{ t('common.profile') }}
          </RouterLink>
          <button
            v-if="canInstall"
            type="button"
            :disabled="isInstalling"
            :class="[
              'w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors',
              isInstalling ? 'opacity-60 cursor-not-allowed' : ''
            ]"
            @click="handleInstall"
          >
            <Download class="w-4 h-4" />
            {{ isInstalling ? t('common.installing') : t('common.installApp') }}
          </button>
          <button
            class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
            @click="dropdownOpen = false;
            logout()"
          >
            <LogOut class="w-4 h-4" />
            {{ t('common.logout') }}
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Global Search -->
  <GlobalSearch
      v-if="searchOpen"
      @close="searchOpen = false"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Menu, LogOut, ChevronDown, User, UserCog, Search, Moon, Sun, Download } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useBusinessStore } from '@/stores/business'
import GlobalSearch from '@/components/common/GlobalSearch.vue'
import { mediaUrl } from '@/utils/media'
import { personName } from '@/utils/names'
import { businessStatusLabels, businessStatusColor } from '@/utils/businessStatus'
import type { BusinessStatus } from '@/types'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useToast } from '@/composables/useToast'
import AppLogo from "@/components/common/AppLogo.vue";
import LanguageSwitcher from "@/components/common/LanguageSwitcher.vue";

const { t } = useI18n()
const toast = useToast()

defineEmits<{ toggleSidebar: [] }>()

const {
  canInstall,
  install
} = usePwaInstall()

const isInstalling = ref(false)

const handleInstall = async () => {
  if (isInstalling.value) return

  dropdownOpen.value = false
  isInstalling.value = true

  try {
    const installed = await install()

    // iOS: qo'llanma oynasi ochildi, natija haqida xabar ko'rsatmaymiz
    if (installed === 'ios-guide') return

    if (installed) {
      toast.success(t('common.installed'))
    } else {
      toast.info(t('common.installCancelled'))
    }
  } catch {
    toast.error(t('common.installFailed'))
  } finally {
    isInstalling.value = false
  }
}

const router = useRouter()
const authStore = useAuthStore()
const businessStore = useBusinessStore()
const dropdownOpen = ref(false)
const searchOpen = ref(false)
const darkMode = ref(false)

function applyTheme(isDark: boolean) {
  darkMode.value = isDark
  document.documentElement.classList.toggle('dark', isDark)
  localStorage.setItem('ontime-theme', isDark ? 'dark' : 'light')
}

function toggleTheme() {
  applyTheme(!darkMode.value)
}

function logout() {
  authStore.logout()
  router.push('/login')
}

function getStatusLabel(status: BusinessStatus) {
  return businessStatusLabels[status] || status
}

function getStatusColor(status: BusinessStatus) {
  return businessStatusColor(status)
}

function onGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault()
    if (authStore.isAdmin) searchOpen.value = true
  }
}

function handleOutsideClick(event: MouseEvent) {
  const target = event.target as HTMLElement

  if (!target.closest('.profile-dropdown')) {
    dropdownOpen.value = false
  }
}

onMounted(() => {
  const savedTheme = localStorage.getItem('ontime-theme')
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
  applyTheme(savedTheme ? savedTheme === 'dark' : prefersDark)
  window.addEventListener('keydown', onGlobalKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown))

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
})

</script>
