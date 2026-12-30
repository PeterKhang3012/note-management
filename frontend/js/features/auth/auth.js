import { api } from '/js/services/api.js'
import { remember } from '/js/services/storage.js'
import { notify } from '/js/components/toast.js'

export async function activate() {
  if (location.hash.startsWith('#activate=')) {
    try {
      await api('activate', { token: location.hash.split('=')[1] })
      notify('Đã kích hoạt tài khoản.')
    } catch (e) {
      notify(e.message)
    }
    history.replaceState(null, '', '/')
  }
}
export async function logout(reset, refresh) {
  await api('logout')
  await remember(null)
  reset()
  location.hash = 'login'
  return refresh()
}
export async function resend() {
  await api('resend')
  notify('Đã gửi lại thư kích hoạt.')
  return
}
export function afterAuth(action) {
  if (action === 'forgot' || action === 'reset') {
    notify(
      action === 'forgot'
        ? 'Nếu email đã đăng ký, bạn sẽ nhận được thư.'
        : 'Đã đặt lại mật khẩu. Hãy đăng nhập.',
    )
    location.hash = 'login'
  }
  if (action === 'register' || action === 'login') history.replaceState(null, '', '/')
}
