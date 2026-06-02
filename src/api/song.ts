import { request } from './request'
import type { Song, ApiResponse } from '@/types'
import { mockSongs } from '@/mock/songs'

const USE_MOCK = true

export const songApi = {
  searchSongs: async (keyword: string): Promise<Song[]> => {
    if (USE_MOCK) {
      const lowerKeyword = keyword.toUpperCase()
      return mockSongs.filter(
        (song) =>
          song.name.includes(keyword) ||
          song.singer.includes(keyword) ||
          song.pinyin.includes(lowerKeyword) ||
          song.pinyin.startsWith(lowerKeyword)
      )
    }
    return request<Song[]>({
      url: '/song/search',
      method: 'get',
      params: { keyword },
    })
  },

  getSongById: async (id: string): Promise<Song | undefined> => {
    if (USE_MOCK) {
      return mockSongs.find((song) => song.id === id)
    }
    return request<Song>({
      url: `/song/${id}`,
      method: 'get',
    })
  },

  getHotSongs: async (page = 1, size = 20): Promise<Song[]> => {
    if (USE_MOCK) {
      const sorted = [...mockSongs].sort((a, b) => b.hot - a.hot)
      return sorted.slice((page - 1) * size, page * size)
    }
    return request<Song[]>({
      url: '/song/hot',
      method: 'get',
      params: { page, size },
    })
  },

  getNewSongs: async (page = 1, size = 20): Promise<Song[]> => {
    if (USE_MOCK) {
      const filtered = mockSongs.filter((s) => s.category === 'new')
      const sorted = [...filtered].sort((a, b) => b.hot - a.hot)
      return sorted.slice((page - 1) * size, page * size)
    }
    return request<Song[]>({
      url: '/song/new',
      method: 'get',
      params: { page, size },
    })
  },

  getSongsByCategory: async (category: string, page = 1, size = 20): Promise<Song[]> => {
    if (USE_MOCK) {
      const filtered = mockSongs.filter((s) => s.category === category || s.language === category)
      const sorted = [...filtered].sort((a, b) => b.hot - a.hot)
      return sorted.slice((page - 1) * size, page * size)
    }
    return request<Song[]>({
      url: '/song/category',
      method: 'get',
      params: { category, page, size },
    })
  },

  getSongsBySinger: async (singerId: string, page = 1, size = 20): Promise<Song[]> => {
    if (USE_MOCK) {
      const filtered = mockSongs.filter((s) => s.singerId === singerId)
      return filtered.slice((page - 1) * size, page * size)
    }
    return request<Song[]>({
      url: `/singer/${singerId}/songs`,
      method: 'get',
      params: { page, size },
    })
  },
}
