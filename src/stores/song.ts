import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Song, Singer, CategoryType, SingerGender } from '@/types'
import { songApi } from '@/api/song'
import { singerApi } from '@/api/singer'
import { mockSongs } from '@/mock/songs'
import { getPinyinInitial } from '@/utils'

export const useSongStore = defineStore('song', () => {
  const searchResults = ref<Song[]>([])
  const searchTotal = ref(0)
  const searchPage = ref(1)
  const searchTotalPages = ref(1)
  const hotSongs = ref<Song[]>([])
  const hotTotal = ref(0)
  const hotPage = ref(1)
  const hotTotalPages = ref(1)
  const newSongs = ref<Song[]>([])
  const newTotal = ref(0)
  const newPage = ref(1)
  const newTotalPages = ref(1)
  const categorySongs = ref<Song[]>([])
  const categoryTotal = ref(0)
  const categoryPage = ref(1)
  const categoryTotalPages = ref(1)
  const singerList = ref<Singer[]>([])
  const singerListAll = ref<Singer[]>([])
  const singerSongs = ref<Song[]>([])
  const singerSongsAll = ref<Song[]>([])
  const singerSongsTotal = ref(0)
  const singerSongsPage = ref(1)
  const singerSongsTotalPages = ref(1)
  const currentSinger = ref<Singer | null>(null)
  const currentCategory = ref<CategoryType | ''>('')
  const currentSingerFilter = ref<CategoryType | 'all'>('all')
  const searchKeyword = ref('')
  const isLoading = ref(false)
  const pageSize = 10

  async function searchSongs(keyword: string, page = 1) {
    searchKeyword.value = keyword
    searchPage.value = page
    if (!keyword.trim()) {
      searchResults.value = []
      searchTotal.value = 0
      searchTotalPages.value = 1
      return
    }
    isLoading.value = true
    try {
      const result = await songApi.searchSongs(keyword, page, pageSize)
      searchResults.value = result.list
      searchTotal.value = result.total
      searchTotalPages.value = result.totalPages
    } catch (e) {
      console.error('Search failed:', e)
      searchResults.value = []
      searchTotal.value = 0
      searchTotalPages.value = 1
    } finally {
      isLoading.value = false
    }
  }

  async function fetchHotSongs(page = 1) {
    hotPage.value = page
    isLoading.value = true
    try {
      const result = await songApi.getHotSongs(page, pageSize)
      hotSongs.value = result.list
      hotTotal.value = result.total
      hotTotalPages.value = result.totalPages
    } catch (e) {
      console.error('Fetch hot songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchNewSongs(page = 1) {
    newPage.value = page
    isLoading.value = true
    try {
      const result = await songApi.getNewSongs(page, pageSize)
      newSongs.value = result.list
      newTotal.value = result.total
      newTotalPages.value = result.totalPages
    } catch (e) {
      console.error('Fetch new songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchCategorySongs(category: CategoryType, page = 1) {
    currentCategory.value = category
    categoryPage.value = page
    isLoading.value = true
    try {
      const result = await songApi.getSongsByCategory(category, page, pageSize)
      categorySongs.value = result.list
      categoryTotal.value = result.total
      categoryTotalPages.value = result.totalPages
    } catch (e) {
      console.error('Fetch category songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSingerList(gender: SingerGender = 'all', page = 1, size = 20) {
    isLoading.value = true
    try {
      singerListAll.value = await singerApi.getSingerList(gender, 1, 100)
      singerList.value = singerListAll.value.slice(0, size)
    } catch (e) {
      console.error('Fetch singer list failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  function searchSingers(keyword: string, page = 1, size = 20) {
    if (!keyword.trim()) {
      singerList.value = singerListAll.value.slice(0, size)
      return
    }
    const keywordLower = keyword.toLowerCase()
    const keywordUpper = keyword.toUpperCase()
    const filtered = singerListAll.value.filter((singer) => {
      if (singer.name.toLowerCase().includes(keywordLower)) return true
      if (singer.pinyin.includes(keywordLower)) return true
      const initials = getPinyinInitial(singer.name)
      return initials.includes(keywordUpper)
    })
    singerList.value = filtered.slice((page - 1) * size, page * size)
  }

  async function fetchSingerSongs(singerId: string, page = 1) {
    singerSongsPage.value = page
    isLoading.value = true
    try {
      const singer = await singerApi.getSingerById(singerId)
      currentSinger.value = singer || null
      const result = await songApi.getSongsBySinger(singerId, 1, 100)
      singerSongsAll.value = result.list
      singerSongsTotal.value = result.total
      filterSingerSongs(currentSingerFilter.value)
    } catch (e) {
      console.error('Fetch singer songs failed:', e)
    } finally {
      isLoading.value = false
    }
  }

  function filterSingerSongs(filter: CategoryType | 'all') {
    currentSingerFilter.value = filter
    let filtered: Song[]
    if (filter === 'all') {
      filtered = singerSongsAll.value
    } else {
      filtered = singerSongsAll.value.filter(song => song.category === filter)
    }
    singerSongsTotal.value = filtered.length
    singerSongsTotalPages.value = Math.ceil(filtered.length / pageSize)
    singerSongs.value = filtered.slice(0, pageSize)
    singerSongsPage.value = 1
  }

  function setSingerSongsPage(page: number) {
    singerSongsPage.value = page
    let filtered: Song[]
    if (currentSingerFilter.value === 'all') {
      filtered = singerSongsAll.value
    } else {
      filtered = singerSongsAll.value.filter(song => song.category === currentSingerFilter.value)
    }
    singerSongs.value = filtered.slice((page - 1) * pageSize, page * pageSize)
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
    searchTotal,
    searchPage,
    searchTotalPages,
    hotSongs,
    hotTotal,
    hotPage,
    hotTotalPages,
    newSongs,
    newTotal,
    newPage,
    newTotalPages,
    categorySongs,
    categoryTotal,
    categoryPage,
    categoryTotalPages,
    singerList,
    singerListAll,
    singerSongs,
    singerSongsAll,
    singerSongsTotal,
    singerSongsPage,
    singerSongsTotalPages,
    currentSinger,
    currentCategory,
    currentSingerFilter,
    searchKeyword,
    isLoading,
    pageSize,
    searchSongs,
    fetchHotSongs,
    fetchNewSongs,
    fetchCategorySongs,
    fetchSingerList,
    fetchSingerSongs,
    filterSingerSongs,
    setSingerSongsPage,
    searchSingers,
    clearSearch,
    getSongById,
    $reset,
  }
})
