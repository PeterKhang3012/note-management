import { esc } from '/js/utils/dom.js'

export const brand = '<div class="brand"><i></i>Nếp</div>'
export const colors = {
  white: 'Trắng',
  mint: 'Bạc hà',
  cream: 'Vàng kem',
  rose: 'Hồng',
  lilac: 'Tím',
  sky: 'Xanh',
}
export const palette = (v) =>
  `<div class="row palette">${Object.entries(colors)
    .map(
      ([k, t]) =>
        `<label title="${t}"><input type="radio" name="color" value="${k}" aria-label="${t}" ${v === k ? 'checked' : ''}><i class="${k}"></i></label>`,
    )
    .join('')}</div>`
export const input = (key, label, type = 'text', extra = '') =>
  `<label>${label}<input name="${key}" type="${type}" required ${extra}></label>`
export const passwords =
  input('password', 'Mật khẩu mới', 'password', 'minlength="8" autocomplete="new-password"') +
  input('confirm', 'Xác nhận mật khẩu', 'password', 'autocomplete="new-password"')
export const current = input('current', 'Mật khẩu hiện tại', 'password')
export const avatar = (u) =>
  u.avatar
    ? `<img class="avatar" alt="" src="${esc(u.avatar)}">`
    : `<b class="avatar">${esc(u.name[0].toUpperCase())}</b>`
export const attr = (v) => (v ? 'selected' : '')
