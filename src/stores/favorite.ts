import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Song } from '@/types'
import { mockSongs } from '@/mock/songs'
import { getFavorites, toggleFavorite as storageToggleFavorite, isFavorite as storageIsFavorite } from '@/utils/storage'

export const useFavoriteStore = defineStore('favorite', () => {
  const favoriteIds = ref<string[]>(getFavorites())

  const favoriteSongs = computed(() =>
    mockSongs.filter((song) => favoriteIds.value.includes(song.id))
  )

  const favoriteCount = computed(() => favoriteIds.value.length)

  function loadFavorites() {
    favoriteIds.value = getFavorites()
  }

  function isFavorite(songId: string): boolean {
    return favoriteIds.value.includes(songId)
  }

  function toggleFavorite(songId: string): boolean {
    const result = storageToggleFavorite(songId)
    if (result) {
      if (!favoriteIds.value.includes(songId)) {
        favoriteIds.value.push(songId)
      }
    } else {
      const index = favoriteIds.value.indexOf(songId)
      if (index > -1) {
        favoriteIds.value.splice(index, 1)
      }
    }
    return result
  }

  function addFavorite(songId: string) {
    if (!favoriteIds.value.includes(songId)) {
      favoriteIds.value.push(songId)
    }
  }

  function removeFavorite(songId: string) {
    const index = favoriteIds.value.indexOf(songId)
    if (index > -1) {
      favoriteIds.value.splice(index, 1)
    }
  }

  function getFavoriteSongs(): Song[] {
    return favoriteSongs.value
  }

  function $reset() {
    favoriteIds.value = []
  }

  return {
    favoriteIds,
    favoriteSongs,
    favoriteCount,
    loadFavorites,
    isFavorite,
    toggleFavorite,
    addFavorite,
    removeFavorite,
    getFavoriteSongs,
    $reset,
  }
})
