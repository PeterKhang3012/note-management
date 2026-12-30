import { session, note } from '/js/core/state.js'
import { pop, box } from '/js/components/modal.js'
import { esc } from '/js/utils/dom.js'
import { op } from '/js/components/buttons.js'
import { api } from '/js/services/api.js'
import { input } from '/js/components/forms.js'

export async function ask(id, question = '') {
  const owner = session.state.user.id
  pop('Nếp AI', '<p>Đang xử lý trên máy…</p>')
  try {
    const r = await api('ai', { id, question })
    if (
      !box.open ||
      session.state.user?.id !== owner ||
      r.sources.some((k) => !note(k) || note(k).locked)
    )
      return
    pop(
      id ? 'Tóm tắt' : 'Câu trả lời',
      '<pre>' +
        esc(r.answer) +
        '</pre>' +
        (id
          ? op('summary', 'Tóm tắt lại')
          : '<h3>Ghi chú tham khảo</h3>' +
            r.sources.map((k) => op('source', esc(note(k)?.title), k)).join('')),
    )
    box.dataset.sources = JSON.stringify(r.sources)
  } catch (e) {
    box.close()
    throw e
  }
}
export function askForm() {
  return pop('Hỏi về ghi chú', input('question', 'Bạn muốn tìm hiểu điều gì?'), 'ask', 'Hỏi AI')
}
