import type { RoomInfo } from '@/types'

const USE_MOCK = true

const mockRoom: RoomInfo = {
  id: 'VIP-888',
  name: 'VIP-888 豪华包厢',
  floor: 3,
  capacity: 12,
  status: 'singing',
}

export const roomApi = {
  getCurrentRoom: async (): Promise<RoomInfo> => {
    if (USE_MOCK) {
      return { ...mockRoom }
    }
    return { ...mockRoom }
  },

  getRoomQrCodeUrl: (roomId: string): string => {
    const baseUrl = window.location.origin
    return `${baseUrl}/mobile?room=${encodeURIComponent(roomId)}`
  },
}
