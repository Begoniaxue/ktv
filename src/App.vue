<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import PlayerBar from '@/components/PlayerBar.vue'
import { usePlaylistStore } from '@/stores/playlist'
import { usePlayerStore } from '@/stores/player'
import { initSocket, disconnectSocket } from '@/utils/socket'

const playlistStore = usePlaylistStore()
const playerStore = usePlayerStore()
let audioTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  initSocket()
  playlistStore.initSocketListeners()

  audioTimer = setInterval(() => {
    if (playerStore.isPlaying && playerStore.currentSong) {
      const newTime = playerStore.currentTime + 1
      if (newTime >= playerStore.currentSong.duration) {
        playlistStore.nextSong()
      } else {
        playerStore.updateCurrentTime(newTime)
      }
    }
  }, 1000)
})

onUnmounted(() => {
  if (audioTimer) {
    clearInterval(audioTimer)
    audioTimer = null
  }
  disconnectSocket()
})
</script>

<template>
  <div id="app-layout">
    <div class="page-container">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>
    <PlayerBar />
  </div>
</template>
