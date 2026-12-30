import { draft, note } from '/js/core/state.js'
import { modal, pop, box } from '/js/components/modal.js'
import { status, extras, openNote } from '/js/features/notes/editor.js'
import { run } from '/js/components/toast.js'
import { AUTOSAVE_MS } from '/js/config/constants.js'
import { $, esc } from '/js/utils/dom.js'
import { api } from '/js/services/api.js'
import { refresh } from '/js/core/sync.js'
import { op } from '/js/components/buttons.js'

export function scheduleSave(e) {
  if (e.target.id === 'upload') return
  draft.dirty = true
  status('Đang chỉnh sửa…')
  clearTimeout(draft.timer)
  draft.timer = setTimeout(() => run(save), AUTOSAVE_MS)
}
export async function save() {
  clearTimeout(draft.timer)
  if (draft.pending) {
    await draft.pending
    return save()
  }
  if (!draft.editor || !draft.dirty) return
  if (draft.conflict) throw Error('Chọn phiên bản cần giữ trước khi tiếp tục.')
  const title = $('#title').value,
    body = $('#body').value
  if (!title.trim() || !body.trim()) {
    status('Cần cả tiêu đề và nội dung')
    return
  }
  const n = draft.editor,
    color = modal.querySelector(':checked').value
  draft.dirty = false
  status('Đang lưu…')
  draft.pending = api('save', { title, body, color, id: n.id, version: n.version || 0 })
    .then((result) => {
      Object.assign(n, result, { title, body, color })
      if (draft.editor === n) {
        status('Đã lưu')
        extras(n)
      }
    })
    .catch(async (e) => {
      draft.dirty = true
      status('Chưa lưu')
      if (e.status === 409) {
        draft.conflict = true
        await refresh()
        const latest = note(n.id)
        if (latest)
          pop(
            'Có thay đổi đồng thời',
            '<p>Bản trên máy chủ</p><strong>' +
              esc(latest.title) +
              '</strong><pre>' +
              esc(latest.body) +
              '</pre>' +
              op('latest', 'Dùng bản máy chủ') +
              op('overwrite', 'Giữ bản đang nhập'),
          )
      }
      throw e
    })
    .finally(() => (draft.pending = null))
  await draft.pending
  await refresh()
}
export async function closeEditor() {
  if (draft.conflict) {
    draft.conflict = false
    await save()
    return
  }
  await save()
  if (draft.dirty && !confirm('Ghi chú chưa đủ tiêu đề và nội dung. Bỏ thay đổi?')) return
  const n = draft.editor
  draft.editor = null
  draft.dirty = false
  modal.close()
  if (n?.protected) {
    await api('close', { id: n.id })
    await refresh()
  }
}
export function resolveConflict(a) {
  const n = note(draft.editor.id)
  draft.conflict = false
  box.close()
  if (a === 'latest') return openNote(n)
  draft.editor.version = n.version
  return save()
}
