export const session = { state: null, offline: false }
export const view = { filter: 'mine', selected: new Set(), search: '', list: false }
export const draft = { editor: null, dirty: false, timer: null, pending: null, conflict: false }
export const note = (id) => session.state.notes.find((n) => n.id === id)
