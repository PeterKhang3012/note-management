import { draft, session, view } from '/js/core/state.js'
import { pop, box } from '/js/components/modal.js'
import { op } from '/js/components/buttons.js'
import { input } from '/js/components/forms.js'
import { esc } from '/js/utils/dom.js'
import { api } from '/js/services/api.js'
import { refresh } from '/js/core/sync.js'

export function tags() {
  pop(
    'Nhãn của ghi chú',
    session.state.labels
      .map((l) => op('tag', esc(l.name), l.id, draft.editor.tags.includes(l.id) ? 'active' : ''))
      .join('') + op('addLabel', '+ Tạo nhãn'),
  )
}
export function labelForm(id) {
  return pop(
    id ? 'Sửa nhãn' : 'Tạo nhãn',
    input(
      'name',
      'Tên nhãn',
      'text',
      'maxlength="50" value="' + esc(session.state.labels.find((l) => l.id === id)?.name) + '"',
    ) +
      '<input type="hidden" name="id" value="' +
      id +
      '">' +
      (id ? op('dropLabel', 'Xóa nhãn', id) : ''),
    'label',
  )
}
export async function dropLabel(id) {
  if (!confirm('Xóa nhãn này? Ghi chú sẽ được giữ lại.')) return
  await api('dropLabel', { id })
  view.selected.delete(id)
  box.close()
  return refresh()
}
export async function toggleTag(key, id) {
  await api('tag', { id: key, label: id })
  await refresh()
  return tags()
}
