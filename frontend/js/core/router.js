import { auth } from '/js/pages/auth.js'
import { session } from '/js/core/state.js'

export function route() {
  const mode = location.hash.slice(1).split('=')[0]
  auth(['register', 'forgot', 'reset'].includes(mode) ? mode : 'login')
}
export function bindRoutes() {
  window.onhashchange = () => {
    if (location.hash.startsWith('#activate=')) location.reload()
    else if (!session.state?.user) route()
  }
}
