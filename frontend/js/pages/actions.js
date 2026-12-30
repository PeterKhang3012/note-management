import { run } from '/js/components/toast.js'
import { session, view, draft, note } from '/js/core/state.js'
import { $ } from '/js/utils/dom.js'
import { box, modal } from '/js/components/modal.js'
import { openNote } from '/js/features/notes/editor.js'
import { closeEditor, resolveConflict, save } from '/js/features/notes/autosave.js'
import { home } from '/js/pages/dashboard.js'
import { logout, resend } from '/js/features/auth/auth.js'
import { reset, refresh } from '/js/core/sync.js'
import { profile, passwordForm } from '/js/features/profile/profile.js'
import { labelForm, dropLabel, tags, toggleTag } from '/js/features/labels/labels.js'
import { api } from '/js/services/api.js'
import { askForm, ask } from '/js/features/ai/ai.js'
import { removeFile } from '/js/features/notes/attachments.js'
import { sharing, changePermission } from '/js/features/sharing/sharing.js'
import { lockForm, disableLock } from '/js/features/privacy/privacy.js'

export function bindActions() {
  document.addEventListener('click', (event) =>
    run(async () => {
      const b = event.target.closest('[data-do]')
      if (!b) return
      const a = b.dataset.do,
        id = Number(b.dataset.id),
        u = session.state.user
      if (a === 'menu') return $('aside').classList.toggle('visible')
      if (a === 'open') return openNote(note(id))
      if (a === 'close') return closeEditor()
      if (a === 'back') {
        box.close()
        return
      }
      if (a === 'source') {
        box.close()
        return openNote(note(id))
      }
      if (a === 'list' || a === 'grid') {
        view.list = a === 'list'
        return home()
      }
      if (a === 'mine' || a === 'shared') {
        if (a === 'shared')
          sessionStorage.setItem(
            'seen-' + u.id,
            String(session.state.notes.filter((n) => n.role !== 'owner').length),
          )
        view.filter = a
        view.search = ''
        view.selected.clear()
        return home()
      }
      if (a === 'filter') {
        view.filter = 'mine'
        view.selected.has(id) ? view.selected.delete(id) : view.selected.add(id)
        return home()
      }
      if (session.offline) throw Error('Cần kết nối mạng để tiếp tục.')
      if (a === 'new') {
        $('aside').classList.remove('visible')
        return openNote()
      }
      if (a === 'latest' || a === 'overwrite') return resolveConflict(a)
      if (a === 'logout') return logout(reset, refresh)
      if (a === 'resend') return resend()
      if (a === 'profile') return profile(u)
      if (a === 'password') return passwordForm()
      if (a === 'addLabel' || a === 'editLabel') return labelForm(id)
      if (a === 'dropLabel') return dropLabel(id)
      if (a === 'pin') {
        if (note(id).locked) return openNote(note(id))
        await api(a, { id })
        return refresh()
      }
      if (a === 'ask') return askForm()
      await save()
      if (!draft.editor) return
      const key = draft.editor.id
      switch (a) {
        case 'summary':
          return ask(key)
        case 'tags':
          return tags()
        case 'tag':
          return toggleTag(key, id)
        case 'removeFile':
          return removeFile(key, id)
        case 'share':
          return sharing()
        case 'permission':
        case 'revoke':
          return changePermission(a, key, b.dataset.id)
        case 'lock':
          return lockForm()
        case 'disable':
          return disableLock(key)
        case 'delete':
          if (!confirm('Xóa vĩnh viễn ghi chú này cùng tệp đính kèm?')) return
          await api(a, { id: key, confirmed: 'yes' })
          draft.editor = null
          draft.dirty = false
          modal.close()
          return refresh()
      }
    }),
  )
}
