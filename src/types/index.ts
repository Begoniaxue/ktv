export interface Song {
  id: string
  name: string
  singer: string
  singerId: string
  cover: string
  duration: number
  language: string
  category: string
  hot: number
  pinyin: string
  audioUrl: string
}

export interface Singer {
  id: string
  name: string
  avatar: string
  gender: 'male' | 'female' | 'group'
  hot: number
  pinyin: string
}

export interface PlayItem {
  id: string
  song: Song
  addTime: number
  status: 'playing' | 'waiting' | 'played'
}

export interface PlayerState {
  isPlaying: boolean
  isOriginal: boolean
  volume: number
  currentTime: number
  currentSong: Song | null
}

export interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  size: number
  totalPages: number
}

export type CategoryType = 'hot' | 'new' | 'mandarin' | 'cantonese' | 'foreign' | 'old'

export const CategoryLabels: Record<CategoryType, string> = {
  hot: '热门',
  new: '新歌',
  mandarin: '国语',
  cantonese: '粤语',
  foreign: '外语',
  old: '老歌',
}

export interface RoomInfo {
  id: string
  name: string
  floor: number
  capacity: number
  status: 'idle' | 'singing' | 'paused'
}

export type SingerGender = 'male' | 'female' | 'group' | 'all'

export const SingerGenderLabels: Record<SingerGender, string> = {
  all: '全部',
  male: '男歌手',
  female: '女歌手',
  group: '组合',
}
