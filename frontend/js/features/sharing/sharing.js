import { draft } from '/js/core/state.js'
import { pop } from '/js/components/modal.js'
import { input, attr } from '/js/components/forms.js'
import { esc } from '/js/utils/dom.js'
import { op } from '/js/components/buttons.js'
import { api } from '/js/services/api.js'
import { refresh } from '/js/core/sync.js'

export const roles = (r) =>
  `<select aria-label="Quyền" name="role"><option value="read">Chỉ xem</option><option value="edit" ${attr(r === 'edit')}>Được sửa</option></select>`
export function sharing() {
  pop(
    'Chia sẻ ghi chú',
    input('email', 'Email, cách nhau bằng dấu phẩy') +
      roles() +
      draft.editor.shares
        .map(
          (s) => `<div class="row wrap">${esc(s.email)}
 ${op('permission', s.role === 'read' ? 'Cho sửa' : 'Chỉ xem', esc(s.email))}
 ${op('revoke', 'Thu hồi', esc(s.email))}</div>`,
        )
        .join(''),
    'share',
    'Chia sẻ',
  )
}
export async function changePermission(a, key, email) {
  const old = draft.editor.shares.find((s) => s.email === email)
  await api('share', {
    id: key,
    email,
    role: a === 'revoke' ? 'remove' : old.role === 'read' ? 'edit' : 'read',
  })
  await refresh()
  return sharing()
}
