import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
let socket
export function subscribeCapacity(handler) {
  socket ||= io(SOCKET_URL, { transports: ['websocket', 'polling'] })
  socket.on('capacity:update', handler)
  return () => {
    socket.off('capacity:update', handler)
    if (socket.listeners('capacity:update').length === 0) { socket.disconnect(); socket = undefined }
  }
}
