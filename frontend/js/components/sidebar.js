import { btn, op } from '/js/components/buttons.js'
import { brand, avatar } from '/js/components/forms.js'
import { esc } from '/js/utils/dom.js'
import { icon } from '/js/components/icons.js'

export function sidebar({ selected, filter, offline, labels, notes, u, shared }) {
  const nav = (id, k, t, count) =>
    `<button data-do="${id}" class="${filter === id ? 'active' : ''}">${icon(k)}${t}<small>${count}</small></button>`
  return `<aside><div class="row">${brand}${btn('menu', 'x', 'Đóng menu', '', 'mobile')}</div>
 ${offline ? '' : btn('new', 'plus', 'Tạo ghi chú', '', 'primary text')}
 ${nav('mine', 'paper', 'Ghi chú của tôi', notes.length - shared)}${nav('shared', 'share', 'Được chia sẻ', shared)}
 <div class="row caption">NHÃN ${offline ? '' : btn('addLabel', 'plus', 'Thêm nhãn')}</div>
 <div class="tags">${labels.map((l) => `<div class="row">${op('filter', icon('tag') + esc(l.name), l.id, selected.has(l.id) ? 'active' : '')}${offline ? '' : btn('editLabel', 'edit', 'Sửa nhãn', l.id)}</div>`).join('') || '<p>Chưa có nhãn</p>'}</div>
 <footer>${op('profile', avatar(u) + '<span>' + esc(u.name) + '<small>' + esc(u.email) + '</small></span>')}${btn('logout', 'out', 'Đăng xuất')}</footer></aside>`
}
