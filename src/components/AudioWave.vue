<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()

const bars = computed(() => Array.from({ length: 32 }, (_, i) => i))

function getBarHeight(index: number) {
  if (!playerStore.isPlaying) return '20%'
  const baseHeight = 30 + Math.sin(Date.now() / 200 + index * 0.5) * 30
  const randomHeight = Math.random() * 40
  return `${Math.min(100, Math.max(10, baseHeight + randomHeight))}%`
}
</script>

<template>
  <div class="flex items-end gap-1 h-full">
    <div
      v-for="(bar, index) in bars"
      :key="bar"
      class="w-2 rounded-t-full bg-gradient-to-t from-ktv-primary via-ktv-accent to-ktv-cyan transition-all duration-150"
      :style="{
        height: getBarHeight(index),
        animationDelay: `${index * 50}ms`,
      }"
    />
  </div>
</template>

<script lang="ts">
export default {
  name: 'AudioWave',
}
</script>
