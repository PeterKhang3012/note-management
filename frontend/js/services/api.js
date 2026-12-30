import { API_URL } from '/js/config/constants.js'

export async function api(action = 'state', data = {}) {
  const response = await fetch(API_URL + '?action=' + action, {
    method: 'POST',
    headers: { 'X-Memo': '1' },
    body: data instanceof FormData ? data : new URLSearchParams(data),
  })
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}
export const fileUrl = (id, file) => API_URL + '?action=file&id=' + id + '&file=' + file
