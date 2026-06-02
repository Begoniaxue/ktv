import { request } from './request'
import type { PlayItem, Song } from '@/types'

const ROOM_ID = import.meta.env.VITE_ROOM_ID || 'room_001'

export const playlistApi = {
  getCurrentPlaylist: async (): Promise<PlayItem[]> => {
    return request<PlayItem[]>({
      url: '/playlist/current',
      method: 'get',
      params: { roomId: ROOM_ID },
    })
  },

  addSong: async (songId: string): Promise<PlayItem> => {
    return request<PlayItem>({
      url: '/playlist/add',
      method: 'post',
      data: { roomId: ROOM_ID, songId },
    })
  },

  removeSong: async (id: string): Promise<void> => {
    return request<void>({
      url: `/playlist/${id}`,
      method: 'delete',
      data: { roomId: ROOM_ID },
    })
  },

  topSong: async (id: string): Promise<void> => {
    return request<void>({
      url: '/playlist/top',
      method: 'post',
      data: { roomId: ROOM_ID, id },
    })
  },

  nextSong: async (): Promise<PlayItem> => {
    return request<PlayItem>({
      url: '/playlist/next',
      method: 'post',
      data: { roomId: ROOM_ID },
    })
  },

  clearPlaylist: async (): Promise<void> => {
    return request<void>({
      url: '/playlist/clear',
      method: 'delete',
      params: { roomId: ROOM_ID },
    })
  },
}

export const playerApi = {
  togglePlay: async (isPlaying: boolean): Promise<void> => {
    return request<void>({
      url: '/player/toggle',
      method: 'post',
      data: { roomId: ROOM_ID, isPlaying },
    })
  },

  toggleOriginal: async (isOriginal: boolean): Promise<void> => {
    return request<void>({
      url: '/player/original',
      method: 'post',
      data: { roomId: ROOM_ID, isOriginal },
    })
  },

  setVolume: async (volume: number): Promise<void> => {
    return request<void>({
      url: '/player/volume',
      method: 'post',
      data: { roomId: ROOM_ID, volume },
    })
  },

  playPrev: async (): Promise<void> => {
    return request<void>({
      url: '/player/prev',
      method: 'post',
      data: { roomId: ROOM_ID },
    })
  },

  playNext: async (): Promise<void> => {
    return request<void>({
      url: '/player/next',
      method: 'post',
      data: { roomId: ROOM_ID },
    })
  },
}
