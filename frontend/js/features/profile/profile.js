import { pop } from '/js/components/modal.js'
import { avatar, input, attr, palette, current, passwords } from '/js/components/forms.js'
import { esc } from '/js/utils/dom.js'
import { op } from '/js/components/buttons.js'

export function profile(u) {
  return pop(
    'Tài khoản',
    avatar(u) +
      '<p>' +
      esc(u.email) +
      '</p>' +
      input('name', 'Tên hiển thị', 'text', 'value="' + esc(u.name) + '"') +
      '<label>Ảnh đại diện<input type="file" name="file" accept="image/png,image/jpeg,image/webp"></label>' +
      '<label>Giao diện<select name="theme"><option value="light">Sáng</option><option value="dark" ' +
      attr(u.theme === 'dark') +
      '>Tối</option></select></label>' +
      '<label>Cỡ chữ<select name="size">' +
      [15, 17, 20].map((s) => '<option ' + attr(s === u.size) + '>' + s + '</option>').join('') +
      '</select></label>Màu mặc định' +
      palette(u.color) +
      op('password', 'Đổi mật khẩu'),
    'profile',
    'Lưu cài đặt',
  )
}
export function passwordForm() {
  return pop('Đổi mật khẩu', current + passwords, 'password')
}
