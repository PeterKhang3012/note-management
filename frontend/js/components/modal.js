import { $ } from '/js/utils/dom.js'
import { btn } from '/js/components/buttons.js'

export const root = $('#root')
export const modal = $('#modal')
export const box = document.body.appendChild(document.createElement('dialog'))
export function pop(title, body, form = '', submit = 'Xác nhận') {
  delete box.dataset.sources
  box.innerHTML =
    `<div class="row"><h2>${title}</h2>${btn('back', 'x', 'Đóng')}</div>` +
    (form
      ? `<form data-form="${form}">${body}<button class="primary">${submit}</button></form>`
      : body)
  if (!box.open) box.showModal()
}
