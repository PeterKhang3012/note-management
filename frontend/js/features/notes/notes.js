import { session, view } from '/js/core/state.js'

export function visibleNotes() {
  const { state } = session
  const { filter, selected, search } = view
  return state.notes.filter(
    (n) =>
      (n.role === 'owner') === (filter === 'mine') &&
      (!selected.size || n.tags.some((t) => selected.has(t))) &&
      (n.title + ' ' + n.body).toLocaleLowerCase().includes(search.toLocaleLowerCase().trim()),
  )
}
