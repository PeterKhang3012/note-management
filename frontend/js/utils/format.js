export const date = (t) =>
  new Date(t).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
export const roleText = (r) => (r === 'read' ? 'Chỉ xem' : 'Được sửa')
