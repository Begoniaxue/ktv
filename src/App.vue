<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import PlayerBar from '@/components/PlayerBar.vue'
import QrCodeModal from '@/components/QrCodeModal.vue'
import { usePlaylistStore } from '@/stores/playlist'
import { usePlayerStore } from '@/stores/player'
import { initSocket, disconnectSocket } from '@/utils/socket'
import { Smartphone } from 'lucide-vue-next'

const route = useRoute()
const playlistStore = usePlaylistStore()
const playerStore = usePlayerStore()
const showQrModal = ref(false)

const isMobilePage = computed(() => route.meta.isMobile === true)

const DESKTOP_VIEWPORT = 'width=1920, height=1080, user-scalable=no'
const MOBILE_VIEWPORT = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'

function updateViewport() {
  let meta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement | null
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'viewport'
    document.head.appendChild(meta)
  }
  meta.content = isMobilePage.value ? MOBILE_VIEWPORT : DESKTOP_VIEWPORT
}

watch(isMobilePage, (mobile) => {
  updateViewport()
  if (mobile) {
    document.documentElement.classList.add('mobile-viewport')
  } else {
    document.documentElement.classList.remove('mobile-viewport')
  }
}, { immediate: true })

let audioElement: HTMLAudioElement | null = null

onMounted(() => {
  initSocket()
  playlistStore.initSocketListeners()
  
  playerStore.initAudio()
  
  audioElement = document.querySelector('audio')
})

onUnmounted(() => {
  disconnectSocket()
})
</script>

<template>
  <div id="app-layout" :class="{ 'mobile-layout': isMobilePage }">
    <div class="page-container">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>
    <div v-if="!isMobilePage" class="player-placeholder h-36 flex-shrink-0"></div>
    <PlayerBar v-if="!isMobilePage" />

    <button
      v-if="!isMobilePage"
      class="fixed right-8 z-50 flex flex-col items-center gap-2 group"
      style="bottom: 12rem;"
      @click="showQrModal = true"
    >
      <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-ktv-primary to-ktv-cyan flex items-center justify-center shadow-neon-purple group-hover:shadow-neon-glow group-hover:scale-110 transition-all duration-300 active:scale-95" :class="showQrModal ? '' : 'animate-pulse-glow'">
        <Smartphone :size="36" class="text-white" />
      </div>
      <span class="text-sm font-bold text-ktv-textMuted group-hover:text-ktv-primary transition-colors duration-300 whitespace-nowrap">手机点歌</span>
    </button>

    <QrCodeModal :visible="showQrModal" @close="showQrModal = false" />
  </div>
</template>
