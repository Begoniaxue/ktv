import { io, type Socket } from 'socket.io-client'
import type { PlayItem, PlayerState } from '@/types'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'
const ROOM_ID = import.meta.env.VITE_ROOM_ID || 'room_001'

let socket: Socket | null = null

export function initSocket(): Socket {
  if (socket) return socket

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  })

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id)
    socket?.emit('room:join', { roomId: ROOM_ID })
  })

  socket.on('disconnect', () => {
    console.log('Socket disconnected')
  })

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error)
  })

  return socket
}

export function getSocket(): Socket | null {
  return socket
}

export function onPlaylistUpdate(callback: (playlist: PlayItem[]) => void) {
  socket?.on('playlist:update', callback)
}

export function onPlayerStateUpdate(callback: (state: PlayerState) => void) {
  socket?.on('player:state', callback)
}

export function onSongAdd(callback: (item: PlayItem) => void) {
  socket?.on('song:add', callback)
}

export function emitSongAdd(songId: string) {
  socket?.emit('song:add', { roomId: ROOM_ID, songId })
}

export function emitPlaylistAction(action: string, data: Record<string, unknown>) {
  socket?.emit('playlist:action', { roomId: ROOM_ID, action, ...data })
}

export function emitPlayerControl(action: string, data: Record<string, unknown>) {
  socket?.emit('player:control', { roomId: ROOM_ID, action, ...data })
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
