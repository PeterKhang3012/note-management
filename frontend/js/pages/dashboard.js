import { session, view } from '/js/core/state.js'
import { root } from '/js/components/modal.js'
import { $ } from '/js/utils/dom.js'
import { dashboardTemplate } from '/pages/dashboard/dashboard.js'
import { visibleNotes } from '/js/features/notes/notes.js'
import { noteCard } from '/js/components/note-card.js'
import { icon } from '/js/components/icons.js'
import { btn } from '/js/components/buttons.js'

export function home() {
  const { state, offline } = session
  const { selected, filter, search, list } = view
  const { user: u, labels, notes } = state
  document.documentElement.dataset.theme = u.theme
  root.style.setProperty('--size', u.size + 'px')
  const shared = notes.filter((n) => n.role !== 'owner').length
  const showShared =
    shared && filter === 'mine' && sessionStorage.getItem('seen-' + u.id) !== String(shared)
  root.innerHTML = dashboardTemplate({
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
  })
  $('#search').oninput = (e) => {
    view.search = e.target.value
    cards()
  }
  cards()
}
function cards() {
  const { state, offline } = session
  const { filter, selected, search, list } = view
  const rows = visibleNotes()
  $('#cards').innerHTML = rows.length
    ? `<div class="cards ${list ? 'list' : ''}">${rows.map((n) => noteCard(n, state, offline)).join('')}</div>`
    : `<div class="empty"><i>${icon(search ? 'search' : 'paper')}</i><h2>${search || selected.size ? 'Không tìm thấy ghi chú' : filter === 'mine' ? 'Bắt đầu với một ý tưởng' : 'Chưa có ghi chú được chia sẻ'}</h2>
 ${filter === 'mine' && !offline && !search && !selected.size ? '<p>Ghi lại điều bạn muốn nhớ. Nếp sẽ tự động lưu.</p>' + btn('new', 'plus', 'Tạo ghi chú đầu tiên', '', 'primary text') : ''}</div>`
}
export function redraw() {
  const focus = document.activeElement === $('#search')
  const cursor = focus ? $('#search').selectionStart : 0
  home()
  if (focus) {
    $('#search').focus()
    $('#search').setSelectionRange(cursor, cursor)
  }
}
