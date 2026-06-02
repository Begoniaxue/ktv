import { request } from './request'
import type { Singer } from '@/types'
import { mockSingers } from '@/mock/singers'

const USE_MOCK = true

export const singerApi = {
  getSingerList: async (gender?: string, page = 1, size = 20): Promise<Singer[]> => {
    if (USE_MOCK) {
      let list = [...mockSingers]
      if (gender && gender !== 'all') {
        list = list.filter((s) => s.gender === gender)
      }
      list.sort((a, b) => b.hot - a.hot)
      return list.slice((page - 1) * size, page * size)
    }
    return request<Singer[]>({
      url: '/singer/list',
      method: 'get',
      params: { gender, page, size },
    })
  },

  getSingerById: async (id: string): Promise<Singer | undefined> => {
    if (USE_MOCK) {
      return mockSingers.find((s) => s.id === id)
    }
    return request<Singer>({
      url: `/singer/${id}`,
      method: 'get',
    })
  },
}
