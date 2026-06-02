import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PlayItem, Song } from '@/types'
import { generateId } from '@/utils'
import { playlistApi } from '@/api/playlist'
import { emitPlaylistAction, emitSongAdd, onPlaylistUpdate } from '@/utils/socket'
import { usePlayerStore } from './player'

export const usePlaylistStore = defineStore('playlist', () => {
  const items = ref<PlayItem[]>([])
  const currentIndex = ref(0)
  const isLoading = ref(false)

  const currentItem = computed(() =>
    items.value.find((item) => item.status === 'playing')
  )

  const waitingItems = computed(() =>
    items.value.filter((item) => item.status === 'waiting')
  )

  const playedItems = computed(() =>
    items.value.filter((item) => item.status === 'played')
  )

  const totalCount = computed(() => items.value.length)
  const waitingCount = computed(() => waitingItems.value.length)

  function initSocketListeners() {
    onPlaylistUpdate((playlist) => {
      items.value = playlist
      const playingIndex = playlist.findIndex((i) => i.status === 'playing')
      if (playingIndex !== -1) {
        currentIndex.value = playingIndex
      }
    })
  }

  async function fetchPlaylist() {
    isLoading.value = true
    try {
      const data = await playlistApi.getCurrentPlaylist()
      items.value = data
    } catch (e) {
      console.warn('Playlist API not available, using local state')
    } finally {
      isLoading.value = false
    }
  }

  async function addSong(song: Song) {
    const existingItem = items.value.find(
      (item) => item.song.id === song.id && item.status === 'waiting'
    )
    if (existingItem) {
      return existingItem
    }

    const playItem: PlayItem = {
      id: generateId(),
      song,
      addTime: Date.now(),
      status: 'waiting',
    }

    if (!currentItem.value && items.value.length === 0) {
      playItem.status = 'playing'
      const playerStore = usePlayerStore()
      playerStore.setCurrentSong(song)
    }

    items.value.push(playItem)

    try {
      await playlistApi.addSong(song.id)
      emitSongAdd(song.id)
    } catch (e) {
      console.warn('Playlist API not available, using local state')
    }

    return playItem
  }

  async function removeSong(id: string) {
    const index = items.value.findIndex((item) => item.id === id)
    if (index === -1) return

    const item = items.value[index]
    if (item.status === 'playing') {
      const nextIndex = items.value.findIndex(
        (i, idx) => idx > index && i.status === 'waiting'
      )
      if (nextIndex !== -1) {
        items.value[nextIndex].status = 'playing'
        const playerStore = usePlayerStore()
        playerStore.setCurrentSong(items.value[nextIndex].song)
      }
    }

    items.value.splice(index, 1)

    try {
      await playlistApi.removeSong(id)
      emitPlaylistAction('remove', { id })
    } catch (e) {
      console.warn('Playlist API not available, using local state')
    }
  }

  async function topSong(id: string) {
    const index = items.value.findIndex((item) => item.id === id)
    if (index === -1 || items.value[index].status === 'playing') return

    const [item] = items.value.splice(index, 1)
    const playingIndex = items.value.findIndex((i) => i.status === 'playing')
    items.value.splice(playingIndex + 1, 0, item)

    try {
      await playlistApi.topSong(id)
      emitPlaylistAction('top', { id })
    } catch (e) {
      console.warn('Playlist API not available, using local state')
    }
  }

  async function nextSong() {
    const playingIndex = items.value.findIndex((i) => i.status === 'playing')
    if (playingIndex === -1) return

    const nextIndex = items.value.findIndex(
      (i, idx) => idx > playingIndex && i.status === 'waiting'
    )

    if (nextIndex !== -1) {
      items.value[playingIndex].status = 'played'
      items.value[nextIndex].status = 'playing'
      currentIndex.value = nextIndex

      const playerStore = usePlayerStore()
      playerStore.setCurrentSong(items.value[nextIndex].song)

      try {
        await playlistApi.nextSong()
        emitPlaylistAction('next', {})
      } catch (e) {
        console.warn('Playlist API not available, using local state')
      }
    }
  }

  async function clearPlaylist() {
    const current = currentItem.value
    items.value = current ? [current] : []

    try {
      await playlistApi.clearPlaylist()
      emitPlaylistAction('clear', {})
    } catch (e) {
      console.warn('Playlist API not available, using local state')
    }
  }

  function $reset() {
    items.value = []
    currentIndex.value = 0
    isLoading.value = false
  }

  return {
    items,
    currentIndex,
    isLoading,
    currentItem,
    waitingItems,
    playedItems,
    totalCount,
    waitingCount,
    initSocketListeners,
    fetchPlaylist,
    addSong,
    removeSong,
    topSong,
    nextSong,
    clearPlaylist,
    $reset,
  }
})
