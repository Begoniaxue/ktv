<script setup lang="ts">
import { computed } from 'vue'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Mic,
  Music,
  Forward,
} from 'lucide-vue-next'
import { usePlayerStore } from '@/stores/player'
import { usePlaylistStore } from '@/stores/playlist'
import { formatDuration } from '@/utils'

const playerStore = usePlayerStore()
const playlistStore = usePlaylistStore()

const currentSong = computed(() => playerStore.currentSong)
const isPlaying = computed(() => playerStore.isPlaying)
const isOriginal = computed(() => playerStore.isOriginal)
const volume = computed(() => playerStore.volume)

const progress = computed(() => {
  if (!currentSong.value) return 0
  return (playerStore.currentTime / currentSong.value.duration) * 100
})

async function handlePlayPause() {
  await playerStore.togglePlay()
}

async function handleOriginal() {
  await playerStore.toggleOriginal()
}

async function handlePrev() {
  await playerStore.playPrev()
}

async function handleNext() {
  await playlistStore.nextSong()
}

function handleVolumeUp() {
  playerStore.volumeUp()
}

function handleVolumeDown() {
  playerStore.volumeDown()
}
</script>

<template>
  <div class="fixed bottom-0 left-0 right-0 w-full h-36 bg-ktv-bgDark/95 backdrop-blur-xl border-t border-ktv-border z-50">
    <div class="w-full h-full flex items-center px-8">
      <div class="absolute top-0 left-0 right-0 h-2 bg-ktv-border">
        <div
          class="h-full bg-gradient-to-r from-ktv-primary via-ktv-accent to-ktv-cyan transition-all duration-300"
          :style="{ width: `${progress}%` }"
        />
      </div>

      <div class="flex items-center gap-6 flex-1 min-w-0">
        <div v-if="currentSong" class="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
          <img :src="currentSong.cover" :alt="currentSong.name" class="w-full h-full object-cover" />
          <div
            v-if="isPlaying"
            class="absolute inset-0 bg-gradient-to-t from-ktv-primary/40 to-transparent animate-pulse-glow"
          />
        </div>
        <div class="min-w-0">
          <h4 class="text-xl font-bold text-ktv-text truncate">{{ currentSong?.name || '暂无歌曲' }}</h4>
          <p class="text-ktv-textMuted text-lg truncate">{{ currentSong?.singer || '-' }}</p>
          <p class="text-ktv-textMuted/60 text-sm mt-1">
            {{ formatDuration(playerStore.currentTime) }} / {{ currentSong ? formatDuration(currentSong.duration) : '00:00' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-6 px-12">
        <button
          class="w-16 h-16 rounded-full flex items-center justify-center text-ktv-textMuted hover:text-ktv-primary transition-all duration-200 active:scale-90"
          @click="handlePrev"
        >
          <SkipBack :size="32" />
        </button>

        <button
          class="w-24 h-24 rounded-full flex items-center justify-center bg-gradient-to-r from-ktv-primary to-ktv-accent text-white shadow-neon-glow hover:scale-110 transition-all duration-300 active:scale-95"
          @click="handlePlayPause"
        >
          <Play v-if="!isPlaying" :size="48" class="ml-1" />
          <Pause v-else :size="48" />
        </button>

        <button
          class="w-16 h-16 rounded-full flex items-center justify-center text-ktv-textMuted hover:text-ktv-primary transition-all duration-200 active:scale-90"
          @click="handleNext"
        >
          <SkipForward :size="32" />
        </button>

        <button
          class="w-20 h-16 rounded-2xl flex items-center justify-center gap-2 bg-ktv-card border-2 border-ktv-accent text-ktv-accent hover:bg-ktv-accent hover:text-white hover:shadow-neon-pink transition-all duration-300 active:scale-95"
          @click="handleNext"
        >
          <Forward :size="24" />
          <span class="text-lg font-bold">切歌</span>
        </button>
      </div>

      <div class="flex items-center gap-6 flex-1 justify-end">
        <button
          class="w-24 h-16 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 active:scale-95"
          :class="isOriginal ? 'bg-ktv-primary text-white shadow-neon-purple' : 'bg-ktv-border text-ktv-textMuted hover:text-ktv-text'"
          @click="handleOriginal"
        >
          <Mic v-if="isOriginal" :size="24" />
          <Music v-else :size="24" />
          <span class="text-lg font-bold">{{ isOriginal ? '原唱' : '伴奏' }}</span>
        </button>

        <div class="flex items-center gap-4">
          <button
            class="w-16 h-16 rounded-xl flex items-center justify-center text-ktv-textMuted hover:text-ktv-cyan transition-all duration-200 active:scale-90"
            @click="handleVolumeDown"
          >
            <VolumeX :size="28" />
          </button>

          <div class="w-40 h-3 bg-ktv-border rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-ktv-cyan to-ktv-primary transition-all duration-200"
              :style="{ width: `${volume}%` }"
            />
          </div>

          <button
            class="w-16 h-16 rounded-xl flex items-center justify-center text-ktv-textMuted hover:text-ktv-cyan transition-all duration-200 active:scale-90"
            @click="handleVolumeUp"
          >
            <Volume2 :size="28" />
          </button>

          <span class="text-xl font-bold text-ktv-text w-16">{{ volume }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>
