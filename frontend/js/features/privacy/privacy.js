import { draft } from '/js/core/state.js'
import { pop, box } from '/js/components/modal.js'
import { current, passwords } from '/js/components/forms.js'
import { op } from '/js/components/buttons.js'
import { api } from '/js/services/api.js'
import { refresh } from '/js/core/sync.js'

export function lockForm() {
  return pop(
    'Mật khẩu ghi chú',
    (draft.editor.protected ? current + op('disable', 'Tắt bảo vệ') : '') + passwords,
    'lock',
  )
}
export async function disableLock(key) {
  await api('disable', { id: key, current: box.querySelector('[name=current]').value })
  box.close()
  return refresh()
}
