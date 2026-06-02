import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Song } from '@/types'
import { mockSongs } from '@/mock/songs'
import { playerApi } from '@/api/playlist'
import { emitPlayerControl } from '@/utils/socket'

export const usePlayerStore = defineStore('player', () => {
  const isPlaying = ref(true)
  const isOriginal = ref(true)
  const volume = ref(80)
  const currentTime = ref(0)
  const currentSong = ref<Song | null>(mockSongs[0])
  const playHistory = ref<Song[]>([])

  const volumePercent = computed(() => `${volume.value}%`)

  async function togglePlay() {
    isPlaying.value = !isPlaying.value
    try {
      await playerApi.togglePlay(isPlaying.value)
      emitPlayerControl('toggle', { isPlaying: isPlaying.value })
    } catch (e) {
      console.warn('Player API not available, using local state')
    }
  }

  async function toggleOriginal() {
    isOriginal.value = !isOriginal.value
    try {
      await playerApi.toggleOriginal(isOriginal.value)
      emitPlayerControl('original', { isOriginal: isOriginal.value })
    } catch (e) {
      console.warn('Player API not available, using local state')
    }
  }

  async function setVolume(value: number) {
    volume.value = Math.max(0, Math.min(100, value))
    try {
      await playerApi.setVolume(volume.value)
      emitPlayerControl('volume', { volume: volume.value })
    } catch (e) {
      console.warn('Player API not available, using local state')
    }
  }

  function volumeUp() {
    setVolume(volume.value + 10)
  }

  function volumeDown() {
    setVolume(volume.value - 10)
  }

  async function playPrev() {
    if (playHistory.value.length > 0) {
      const prevSong = playHistory.value.pop()
      if (prevSong && currentSong.value) {
        playHistory.value.push(currentSong.value)
      }
      if (prevSong) {
        currentSong.value = prevSong
      }
    }
    try {
      await playerApi.playPrev()
      emitPlayerControl('prev', {})
    } catch (e) {
      console.warn('Player API not available, using local state')
    }
  }

  function setCurrentSong(song: Song) {
    if (currentSong.value) {
      playHistory.value.push(currentSong.value)
    }
    currentSong.value = song
    currentTime.value = 0
    isPlaying.value = true
  }

  function updateCurrentTime(time: number) {
    currentTime.value = time
  }

  function $reset() {
    isPlaying.value = true
    isOriginal.value = true
    volume.value = 80
    currentTime.value = 0
    currentSong.value = mockSongs[0]
    playHistory.value = []
  }

  return {
    isPlaying,
    isOriginal,
    volume,
    currentTime,
    currentSong,
    volumePercent,
    togglePlay,
    toggleOriginal,
    setVolume,
    volumeUp,
    volumeDown,
    playPrev,
    setCurrentSong,
    updateCurrentTime,
    $reset,
  }
})
