<template>
  <div class="flex h-screen bg-slate-50 overflow-hidden">
    <!-- Mobile overlay -->
    <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-black/50 lg:hidden"
        @click="sidebarOpen = false"
    />

    <!-- Sidebar -->
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <Header @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <!-- Trial/Expired Banner -->
      <TrialBanner />

      <!-- Page content -->
      <main class="flex-1 z-30 overflow-y-auto lg:pb-4 mb-14 sm:mb-12 sm:p-6 xl:mb-8">
        <div v-if="!ready" class="flex items-center justify-center h-full text-slate-400 text-sm">
          {{ t('common.loading') }}
        </div>
        <RouterView v-else />
      </main>
      <Footer/>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useBusinessStore } from '@/stores/business'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
import TrialBanner from '@/components/common/TrialBanner.vue'
import Footer from "@/components/layout/Footer.vue";
import { useI18n } from 'vue-i18n'
import { useSupportUnreadForCurrentUser } from '@/composables/supportUnreadSetup'

const { t } = useI18n()

const businessStore = useBusinessStore()
const sidebarOpen = ref(false)
// Har bir sahifa businessStore.business'ni o'z holicha (mount vaqtida) o'qiydi.
// Agar RouterView business hali yuklanmasdan turib render bo'lsa, o'sha sahifa
// businessId'siz so'rov yuborib bo'sh/xato natija olardi — shu poyga holatini
// (race condition) oldini olish uchun birinchi yuklanish tugaguncha kutamiz.
const ready = ref(false)

// Support/Yordam: yangi javob belgisi (pastki menyu, chap menyu)
useSupportUnreadForCurrentUser()

onMounted(async () => {
  await businessStore.fetchMyBusiness()
  ready.value = true
})
</script>
