import { icon } from '/js/components/icons.js'

export const btn = (a, k, label, id = '', cls = '') =>
  `<button type="button" class="${cls}" data-do="${a}" data-id="${id}" aria-label="${label}" title="${label}">${icon(k)}${cls.includes('text') ? label : ''}</button>`
export const op = (a, t, id = '', cls = '') =>
  `<button type="button" class="${cls}" data-do="${a}" data-id="${id}">${t}</button>`
