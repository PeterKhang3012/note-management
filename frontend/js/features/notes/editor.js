import { session, draft, note } from '/js/core/state.js'
import { $, esc } from '/js/utils/dom.js'
import { modal, pop, box } from '/js/components/modal.js'
import { current, palette } from '/js/components/forms.js'
import { icon } from '/js/components/icons.js'
import { btn } from '/js/components/buttons.js'
import { fileUrl } from '/js/services/api.js'
import { notify } from '/js/components/toast.js'

export function status(t) {
  if ($('#status')) $('#status').textContent = t
}
export function openNote(n) {
  if (n?.locked)
    return pop(
      'Mở khóa ghi chú',
      current + '<input type="hidden" name="id" value="' + n.id + '">',
      'unlock',
      'Mở khóa',
    )
  draft.editor = n || {
    id: 0,
    title: '',
    body: '',
    color: session.state.user.color,
    role: 'owner',
    files: [],
    tags: [],
  }
  draft.dirty = draft.conflict = false
  const read = session.offline || draft.editor.role === 'read'
  modal.innerHTML = `<div class="row"><small role="status" id="status">${read ? 'Chỉ xem' : 'Tự động lưu'}</small>${btn('close', 'x', 'Đóng')}</div>
 <input id="title" aria-label="Tiêu đề" maxlength="200" placeholder="Tiêu đề" value="${esc(draft.editor.title)}" ${read ? 'readonly' : ''}>
 <textarea id="body" aria-label="Nội dung" maxlength="50000" placeholder="Viết ghi chú…" ${read ? 'readonly' : ''}>${esc(draft.editor.body)}</textarea>
 ${read ? '' : palette(draft.editor.color)}<div id="extras"></div>`
  extras(draft.editor)
  modal.showModal()
}
export function extras(n) {
  const own = n.role === 'owner',
    edit = n.role !== 'read'
  $('#extras').innerHTML = session.offline
    ? ''
    : `<div class="row wrap">${n.files
        .map((f) => {
          const url = fileUrl(n.id, f.id)
          return `<div class="attachment">${f.mime.startsWith('video/') ? '<video controls src="' + url + '"></video>' : ''}<a href="${url}" target="_blank" rel="noopener">${esc(f.name)}</a>${edit ? btn('removeFile', 'x', 'Gỡ tệp', f.id) : ''}</div>`
        })
        .join('')}</div><div class="row wrap tools">
 ${edit ? '<label class="upload">' + icon('clip') + ' Tệp<input type="file" id="upload" multiple></label>' : ''}
 ${n.id ? btn('summary', 'ai', 'Tóm tắt', '', 'text') + (own ? btn('pin', 'pin', n.pin ? 'Bỏ ghim' : 'Ghim', n.id, n.pin ? 'pinned' : '') + btn('tags', 'tag', 'Nhãn') + btn('lock', 'lock', 'Mật khẩu') + btn('share', 'share', 'Chia sẻ') + btn('delete', 'trash', 'Xóa') : '') : ''}</div>`
}
export function syncEditor() {
  if (draft.editor?.id && !draft.pending) {
    const n = note(draft.editor.id)
    if (!n || n.locked || n.role !== draft.editor.role) {
      draft.editor = null
      modal.close()
      box.close()
      draft.dirty = false
      notify('Quyền truy cập đã thay đổi.')
    } else {
      if (n.version !== draft.editor.version && !draft.dirty) {
        const pos = $('#body').selectionStart
        $('#body').value = n.body
        $('#title').value = n.title
        modal.querySelector('[value="' + n.color + '"]').checked = true
        $('#body').setSelectionRange(pos, pos)
        draft.editor = n
        status('Đã đồng bộ')
      }
      if (!draft.dirty) draft.editor = n
      extras(n)
    }
  }
}
