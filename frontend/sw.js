const version = 'nep-shell-v2'
const assets = [
  '/',
  '/js/config/constants.js',
  '/js/utils/dom.js',
  '/js/utils/format.js',
  '/js/components/icons.js',
  '/js/components/buttons.js',
  '/js/components/forms.js',
  '/js/components/toast.js',
  '/js/components/modal.js',
  '/js/services/api.js',
  '/js/services/storage.js',
  '/js/services/websocket.js',
  '/js/core/state.js',
  '/pages/auth/auth.js',
  '/js/pages/auth.js',
  '/js/core/router.js',
  '/js/features/auth/auth.js',
  '/js/components/sidebar.js',
  '/pages/dashboard/dashboard.js',
  '/js/components/note-card.js',
  '/js/features/notes/notes.js',
  '/js/pages/dashboard.js',
  '/js/features/notes/editor.js',
  '/js/core/sync.js',
  '/js/features/notes/autosave.js',
  '/js/features/notes/attachments.js',
  '/js/features/sharing/sharing.js',
  '/js/features/labels/labels.js',
  '/js/features/ai/ai.js',
  '/js/features/profile/profile.js',
  '/js/features/privacy/privacy.js',
  '/js/pages/actions.js',
  '/js/pages/forms.js',
  '/js/app.js',
  '/css/base/reset.css',
  '/css/base/variables.css',
  '/css/base/global.css',
  '/css/components/buttons.css',
  '/css/components/forms.css',
  '/css/base/layout.css',
  '/css/pages/auth.css',
  '/css/components/sidebar.css',
  '/css/pages/dashboard.css',
  '/css/components/note-card.css',
  '/css/components/modal.css',
  '/css/pages/editor.css',
  '/css/components/toast.css',
  '/css/responsive.css',
  '/css/app.css',
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('nep-shell-') && k !== version) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (
    e.request.method !== 'GET' ||
    url.origin !== location.origin ||
    !assets.includes(url.pathname)
  )
    return
  e.respondWith(
    (async () => {
      const c = await caches.open(version)
      try {
        const r = await fetch(e.request)
        if (r.ok) await c.put(url.pathname, r.clone())
        return r
      } catch {
        return c.match(url.pathname)
      }
    })(),
  )
})
