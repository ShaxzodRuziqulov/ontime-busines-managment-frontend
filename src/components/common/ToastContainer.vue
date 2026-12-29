<script setup lang="ts">
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const { toasts, remove } = useToast()

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const styles = {
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

const iconStyles = {
  success: 'text-emerald-500',
  error: 'text-red-500',
  warning: 'text-amber-500',
  info: 'text-blue-500',
}
</script>

<template>
  <Teleport to="body">
    <!--
      Telefon/planshet (< lg): tepada — pastki menyu (Footer, lg:hidden) ustiga tushmasligi uchun;
      eng yangi toast eng tepada (flex-col-reverse), tepadan tushib keladi.
      Kompyuter (lg+): pastki o'ng burchak, pastdan chiqadi.
    -->
    <div class="fixed inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-[9999] flex w-auto flex-col-reverse gap-2 pointer-events-none sm:inset-x-auto sm:right-5 sm:w-full sm:max-w-sm lg:top-auto lg:bottom-5 lg:flex-col">
      <TransitionGroup
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 -translate-y-4 lg:translate-y-4 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-2 lg:translate-y-2 scale-95"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="[
            'flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg pointer-events-auto',
            styles[toast.type],
          ]"
        >
          <component
            :is="icons[toast.type]"
            :class="['w-5 h-5 flex-shrink-0 mt-0.5', iconStyles[toast.type]]"
          />
          <p class="text-sm font-medium flex-1 leading-snug">{{ toast.message }}</p>
          <button
            @click="remove(toast.id)"
            class="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
            :aria-label="t('common.close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
