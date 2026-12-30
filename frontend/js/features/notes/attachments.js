import { draft } from '/js/core/state.js'
import { save } from '/js/features/notes/autosave.js'
import { api } from '/js/services/api.js'
import { refresh } from '/js/core/sync.js'

export async function upload(e) {
  if (e.target.id !== 'upload') return
  const files = [...e.target.files]
  await save()
  if (!draft.editor.id || draft.dirty) throw Error('Nhập tiêu đề và nội dung trước khi đính kèm.')
  for (const file of files) {
    const data = new FormData()
    data.append('file', file)
    data.append('id', draft.editor.id)
    await api('upload', data)
    await refresh()
  }
}
export async function removeFile(key, id) {
  await api('removeFile', { id: key, file: id })
  return refresh()
}
