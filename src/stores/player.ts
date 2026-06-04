import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Song } from '@/types'
import { mockSongs } from '@/mock/songs'
import { playerApi } from '@/api/playlist'
import { emitPlayerControl } from '@/utils/socket'

let audioElement: HTMLAudioElement | null = null

function getAudioElement(): HTMLAudioElement {
  if (!audioElement) {
    audioElement = new Audio()
    audioElement.preload = 'auto'
  }
  return audioElement
}

export const usePlayerStore = defineStore('player', () => {
  const isPlaying = ref(false)
  const isOriginal = ref(true)
  const volume = ref(80)
  const currentTime = ref(0)
  const duration = ref(0)
  const currentSong = ref<Song | null>(mockSongs[0])
  const playHistory = ref<Song[]>([])
  const isLoading = ref(false)

  const volumePercent = computed(() => `${volume.value}%`)

  const audio = getAudioElement()

  audio.volume = volume.value / 100

  audio.addEventListener('timeupdate', () => {
    currentTime.value = Math.floor(audio.currentTime)
  })

  audio.addEventListener('loadedmetadata', () => {
    duration.value = Math.floor(audio.duration)
  })

  audio.addEventListener('ended', () => {
    isPlaying.value = false
  })

  audio.addEventListener('play', () => {
    isPlaying.value = true
  })

  audio.addEventListener('pause', () => {
    isPlaying.value = false
  })

  watch(currentSong, (newSong) => {
    if (newSong) {
      isLoading.value = true
      audio.src = newSong.audioUrl
      audio.load()
      if (isPlaying.value) {
        audio.play().catch((e) => {
          console.warn('Auto-play failed:', e)
          isPlaying.value = false
        })
      }
      isLoading.value = false
    }
  })

  watch(volume, (newVolume) => {
    audio.volume = newVolume / 100
  })

  async function togglePlay() {
    if (!currentSong.value) return
    
    if (isPlaying.value) {
      audio.pause()
    } else {
      try {
        await audio.play()
      } catch (e) {
        console.warn('Play failed:', e)
      }
    }
    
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
  }

  function playSong(song: Song) {
    setCurrentSong(song)
    audio.play().catch((e) => {
      console.warn('Play failed:', e)
    })
  }

  function updateCurrentTime(time: number) {
    currentTime.value = time
    audio.currentTime = time
  }

  function initAudio() {
    if (currentSong.value) {
      audio.src = currentSong.value.audioUrl
      audio.load()
    }
  }

  function $reset() {
    audio.pause()
    isPlaying.value = false
    isOriginal.value = true
    volume.value = 80
    currentTime.value = 0
    duration.value = 0
    currentSong.value = mockSongs[0]
    playHistory.value = []
  }

  return {
    isPlaying,
    isOriginal,
    volume,
    currentTime,
    duration,
    currentSong,
    playHistory,
    isLoading,
    volumePercent,
    togglePlay,
    toggleOriginal,
    setVolume,
    volumeUp,
    volumeDown,
    playPrev,
    setCurrentSong,
    playSong,
    updateCurrentTime,
    initAudio,
    $reset,
  }
})
