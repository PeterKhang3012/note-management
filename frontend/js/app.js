import { bindRoutes, route } from '/js/core/router.js'
import { bindForms } from '/js/pages/forms.js'
import { bindActions } from '/js/pages/actions.js'
import { draft, session } from '/js/core/state.js'
import { refresh } from '/js/core/sync.js'
import { run, notify } from '/js/components/toast.js'
import { save } from '/js/features/notes/autosave.js'
import { activate } from '/js/features/auth/auth.js'

bindRoutes()
bindForms()
bindActions()

window.onbeforeunload = (e) => {
  if (draft.dirty || draft.pending) {
    e.preventDefault()
    e.returnValue = ''
  }
}
window.ononline = () =>
  run(async () => {
    await refresh()
    if (draft.dirty && !draft.conflict) await save()
  })
window.onoffline = () => {
  if (draft.dirty || draft.pending) notify('Mất mạng. Giữ cửa sổ này để lưu lại khi có mạng.')
  else run(refresh)
}
window.onfocus = () => {
  if (session.state?.user && navigator.onLine) run(refresh)
}
run(async () => {
  await activate()
  if (location.hash.startsWith('#reset=')) {
    route()
    return
  }
  await refresh()
})
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('/sw.js')
    .catch(() => notify('Chưa bật được chế độ ngoại tuyến.'))
