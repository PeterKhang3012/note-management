const paths = {
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 5h16M4 12h16M4 19h16',
  menu: 'M3 5h18M3 12h18M3 19h18',
  pin: 'M14 3l7 7-2 1-5 4v4l-9-9h4l4-5zM10 14l-7 7',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  share: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0M18 4a4 4 0 0 1 0 8M20 15q3 1 3 5',
  tag: 'M3 3h9l9 9-9 9-9-9zM8 8h.1',
  paper: 'M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6M9 12h4',
  ai: 'M10 4Q11 13 19 14Q11 15 10 23Q9 15 1 14Q9 13 10 4ZM19 1v8M15 5h8',
  trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  edit: 'M4 16L16 4l4 4L8 20l-5 1zM14 6l4 4',
  clip: 'M8 12l7-7a4 4 0 0 1 6 6L11 21A6 6 0 0 1 3 12l10-10M7 14l8-8',
  out: 'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
}
export const icon = (k) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
