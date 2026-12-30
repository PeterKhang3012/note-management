import { session, draft, view } from '/js/core/state.js'
import { root, modal, box } from '/js/components/modal.js'
import { route } from '/js/core/router.js'
import { api } from '/js/services/api.js'
import { cached, remember } from '/js/services/storage.js'
import { notify, run } from '/js/components/toast.js'
import { createLiveConnection } from '/js/services/websocket.js'
import { redraw } from '/js/pages/dashboard.js'
import { syncEditor } from '/js/features/notes/editor.js'

const live = createLiveConnection(
  () => run(refresh),
  () => session.state?.user,
)
export function reset() {
  box.close()
  modal.close()
  draft.editor = null
  draft.dirty = false
  draft.conflict = false
  clearTimeout(draft.timer)
  view.selected.clear()
  view.search = ''
  view.filter = 'mine'
  document.documentElement.dataset.theme = 'light'
}
// A mutation must see its refreshed state even when a socket event arrives concurrently.
let refreshQueue = Promise.resolve()
export function refresh() {
  const result = refreshQueue.then(readState)
  refreshQueue = result.catch(() => {})
  return result
}
async function readState() {
  let next,
    local = false
  try {
    next = await api()
  } catch (e) {
    if (e.status) throw e
    next = await cached()
    local = true
  }
  if (local && (draft.dirty || draft.pending)) return
  if (!local) await remember(next).catch(() => notify('Không thể lưu bản đọc ngoại tuyến.'))
  const prev = session.state?.user?.id,
    wasOffline = session.offline
  if (box.dataset.sources && box.open) {
    const available = new Set(next?.notes?.filter((n) => !n.locked).map((n) => n.id))
    if (JSON.parse(box.dataset.sources).some((id) => !available.has(id))) box.close()
  }
  if (prev && prev !== next?.user?.id) reset()
  session.state = next
  session.offline = local
  if (!session.state?.user) {
    live.close()
    if (!root.querySelector('.entry') || prev) route()
    return
  }
  if (!session.offline) live.connect()
  if (wasOffline !== session.offline) {
    box.close()
    if (draft.editor && !draft.dirty) {
      modal.close()
      draft.editor = null
    }
  }
  redraw()
  syncEditor()
}
