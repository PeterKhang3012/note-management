import { sidebar } from '/js/components/sidebar.js'
import { btn, op } from '/js/components/buttons.js'
import { icon } from '/js/components/icons.js'
import { esc } from '/js/utils/dom.js'

export function dashboardTemplate({
  selected,
  filter,
  offline,
  labels,
  notes,
  u,
  shared,
  search,
  list,
  showShared,
}) {
  return `<div class="workspace">${sidebar({ selected, filter, offline, labels, notes, u, shared })}
 <section class="desk"><header class="row">${btn('menu', 'menu', 'Menu', '', 'mobile')}
 <label class="search">${icon('search')}<input id="search" type="search" aria-label="Tìm ghi chú" placeholder="Tìm trong ghi chú…" value="${esc(search)}"></label>
 ${offline ? '' : btn('ask', 'ai', 'Hỏi AI', '', 'text ai')}</header>
 ${offline ? '<p class="banner">Ngoại tuyến · Chỉ xem bản lưu trên thiết bị</p>' : u.verified ? '' : `<div class="banner">Email chưa xác minh. Hãy kiểm tra hộp thư để kích hoạt. ${op('resend', 'Gửi lại')}</div>`}
 ${showShared ? '<div class="banner">' + op('shared', 'Có ' + shared + ' ghi chú được chia sẻ với bạn →') + '</div>' : ''}
 <div class="row heading"><h1>${filter === 'mine' ? 'Ghi chú của tôi' : 'Được chia sẻ'}</h1>
 <div class="row switch">${btn('grid', 'grid', 'Lưới', '', list ? '' : 'active')}${btn('list', 'list', 'Danh sách', '', list ? 'active' : '')}</div></div>
 <div id="cards"></div>${offline ? '' : btn('new', 'plus', 'Tạo ghi chú', '', 'mobile floating primary')}</section></div>`
}
