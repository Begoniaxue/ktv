import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Song, Singer, CategoryType, SingerGender } from '@/types'
import { songApi } from '@/api/song'
import { singerApi } from '@/api/singer'
import { mockSongs } from '@/mock/songs'

export const useSongStore = defineStore('song', () => {
  const searchResults = ref<Song[]>([])
  const hotSongs = ref<Song[]>([])
  const newSongs = ref<Song[]>([])
  const categorySongs = ref<Song[]>([])
  const singerList = ref<Singer[]>([])
  const singerSongs = ref<Song[]>([])
  const currentSinger = ref<Singer | null>(null)
  const currentCategory = ref<CategoryType | ''>('')
  const searchKeyword = ref('')
  const isLoading = ref(false)

  async function searchSongs(keyword: string) {
    searchKeyword.value = keyword
    if (!keyword.trim()) {
      searchResults.value = []
      return
    }
    isLoading.value = true
    try {
      searchResults.value = await songApi.searchSongs(keyword)
    } catch (e) {
      console.error('Search failed:', e)
      searchResults.value = []
    } finally {
      isLoading.value = false
    }
  }

  async function fetchHotSongs(page = 1, size = 20) {
    isLoading.value = true
    try {
      hotSongs.value = await songApi.getHotSongs(page, size)
    } catch (e) {
      console.error('Fetch hot songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchNewSongs(page = 1, size = 20) {
    isLoading.value = true
    try {
      newSongs.value = await songApi.getNewSongs(page, size)
    } catch (e) {
      console.error('Fetch new songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchCategorySongs(category: CategoryType, page = 1, size = 20) {
    currentCategory.value = category
    isLoading.value = true
    try {
      categorySongs.value = await songApi.getSongsByCategory(category, page, size)
    } catch (e) {
      console.error('Fetch category songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSingerList(gender: SingerGender = 'all', page = 1, size = 20) {
    isLoading.value = true
    try {
      singerList.value = await singerApi.getSingerList(gender, page, size)
    } catch (e) {
      console.error('Fetch singer list failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSingerSongs(singerId: string, page = 1, size = 20) {
    isLoading.value = true
    try {
      const singer = await singerApi.getSingerById(singerId)
      currentSinger.value = singer || null
      singerSongs.value = await songApi.getSongsBySinger(singerId, page, size)
    } catch (e) {
      console.error('Fetch singer songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  function clearSearch() {
    searchKeyword.value = ''
    searchResults.value = []
  }

  function getSongById(id: string): Song | undefined {
    return mockSongs.find((s) => s.id === id)
  }

  function $reset() {
    searchResults.value = []
    hotSongs.value = []
    newSongs.value = []
    categorySongs.value = []
    singerList.value = []
    singerSongs.value = []
    currentSinger.value = null
    currentCategory.value = ''
    searchKeyword.value = ''
    isLoading.value = false
  }

  return {
    searchResults,
    hotSongs,
    newSongs,
    categorySongs,
    singerList,
    singerSongs,
    currentSinger,
    currentCategory,
    searchKeyword,
    isLoading,
    searchSongs,
    fetchHotSongs,
    fetchNewSongs,
    fetchCategorySongs,
    fetchSingerList,
    fetchSingerSongs,
    clearSearch,
    getSongById,
    $reset,
  }
})
