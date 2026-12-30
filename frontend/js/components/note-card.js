import { esc } from '/js/utils/dom.js'
import { icon } from '/js/components/icons.js'
import { btn } from '/js/components/buttons.js'
import { roleText, date } from '/js/utils/format.js'
import { fileUrl } from '/js/services/api.js'

export function noteCard(n, state, offline) {
  const labels = state.labels.filter((l) => n.tags.includes(l.id))
  const img = n.files.find((f) => /^image\/(jpeg|png|gif|webp)$/.test(f.mime))
  return `<article class="${n.color}">
 <button class="card" data-do="open" data-id="${n.id}">
 ${img ? '<img loading="lazy" alt="" src="' + fileUrl(n.id, img.id) + '">' : ''}
 <strong>${esc(n.title)}</strong><span class="preview">${esc(n.body)}</span>
 ${n.since ? '<small>' + esc(n.author) + ' · ' + roleText(n.role) + ' · ' + date(n.since) + '</small>' : ''}
 <span class="row wrap">${labels.map((l) => '<small class="chip">' + esc(l.name) + '</small>').join('')}</span>
 <span class="row meta">${date(n.updated)} ${n.shared ? icon('share') : ''}${n.protected ? icon('lock') : ''}${n.files.length ? icon('clip') : ''}</span></button>
 ${n.role === 'owner' && !offline ? btn('pin', 'pin', n.pin ? 'Bỏ ghim' : 'Ghim', n.id, 'pin ' + (n.pin ? 'pinned' : '')) : n.pin ? icon('pin') : ''}</article>`
}
