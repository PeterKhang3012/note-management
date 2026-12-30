import { $ } from '/js/utils/dom.js'

let timer
export function notify(t) {
  const box = $('#toast')
  if (!box.matches(':popover-open')) box.showPopover()
  box.textContent = t
  clearTimeout(timer)
  timer = setTimeout(() => box.hidePopover(), 5500)
}
export const run = (fn) =>
  Promise.resolve()
    .then(fn)
    .catch((e) => notify(e.message))
