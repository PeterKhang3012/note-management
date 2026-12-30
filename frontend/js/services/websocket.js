import { RECONNECT_MS, LIVE_PATH } from '/js/config/constants.js'

export function createLiveConnection(onChange, canReconnect) {
  let socket
  function connect() {
    if (socket && socket.readyState < 2) return
    socket = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + LIVE_PATH,
    )
    socket.onmessage = onChange
    socket.onopen = onChange
    socket.onclose = () =>
      setTimeout(() => {
        if (canReconnect() && navigator.onLine) connect()
      }, RECONNECT_MS)
  }
  return { connect, close: () => socket?.close() }
}
