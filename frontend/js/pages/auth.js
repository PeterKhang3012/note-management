import { authTemplate } from '/pages/auth/auth.js'
import { root } from '/js/components/modal.js'

export function auth(mode) {
  root.innerHTML = authTemplate(mode)
}
