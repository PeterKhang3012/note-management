import { draft, note } from '/js/core/state.js'
import { modal, box } from '/js/components/modal.js'
import { run } from '/js/components/toast.js'
import { ask } from '/js/features/ai/ai.js'
import { api } from '/js/services/api.js'
import { afterAuth } from '/js/features/auth/auth.js'
import { refresh } from '/js/core/sync.js'
import { openNote } from '/js/features/notes/editor.js'
import { sharing } from '/js/features/sharing/sharing.js'
import { tags } from '/js/features/labels/labels.js'
import { scheduleSave, closeEditor } from '/js/features/notes/autosave.js'
import { upload } from '/js/features/notes/attachments.js'

export function bindForms() {
  modal.oninput = scheduleSave
  modal.oncancel = (e) => {
    e.preventDefault()
    run(closeEditor)
  }
  modal.onchange = (e) => run(() => upload(e))
  document.addEventListener('submit', (e) => {
    e.preventDefault()
    const form = e.target,
      button = e.submitter
    if (button) button.disabled = true
    run(async () => {
      const action = form.dataset.form,
        data = new FormData(form)
      if (action === 'ask') return ask(0, data.get('question'))
      if (action === 'reset') data.set('token', location.hash.split('=')[1])
      if (['share', 'lock'].includes(action)) data.set('id', draft.editor.id)
      await api(action, data)
      box.close()
      afterAuth(action)
      if (action === 'lock') {
        draft.editor = null
        modal.close()
      }
      await refresh()
      if (action === 'unlock') openNote(note(+data.get('id')))
      if (action === 'share') sharing()
      if (action === 'label' && draft.editor) tags()
    }).finally(() => {
      if (button) button.disabled = false
    })
  })
}
