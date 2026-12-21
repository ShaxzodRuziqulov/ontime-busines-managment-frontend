<template>
  <RouterView />
  <ToastContainer />
  <IosInstallGuide />
</template>

<script setup lang="ts">
import ToastContainer from '@/components/common/ToastContainer.vue'
import IosInstallGuide from '@/components/common/IosInstallGuide.vue'
</script>