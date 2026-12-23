<template>
  <a
    v-if="show"
    :href="clientAppUrl"
    class="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
  >
    <ArrowLeft class="h-4 w-4" />
    {{ t('switch.backToSite') }}
  </a>
</template>

<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { cameFromClient, clientAppUrl } from '@/composables/useClientEntry'

const { t } = useI18n()
const show = cameFromClient()
</script>
