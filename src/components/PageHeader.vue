<script setup lang="ts">
import { Home, ChevronLeft } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

const props = defineProps<{
  title: string
  showBack?: boolean
}>()

const router = useRouter()

function goHome() {
  router.push('/')
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="flex items-center justify-between h-24 px-8">
    <div class="flex items-center gap-4">
      <button
        v-if="showBack"
        class="w-16 h-16 rounded-xl flex items-center justify-center bg-ktv-card border border-ktv-border text-ktv-text hover:border-ktv-primary hover:text-ktv-primary transition-all duration-300 active:scale-95"
        @click="goBack"
      >
        <ChevronLeft :size="32" />
      </button>
      <h1 class="text-4xl font-bold text-ktv-text tracking-wider">{{ title }}</h1>
    </div>

    <button
      class="w-16 h-16 rounded-xl flex items-center justify-center bg-ktv-card border border-ktv-border text-ktv-text hover:border-ktv-accent hover:text-ktv-accent transition-all duration-300 active:scale-95"
      @click="goHome"
    >
      <Home :size="28" />
    </button>
  </div>
</template>
