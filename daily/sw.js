// 我的每日：時間到跳通知（只有打開通知的那支手機會收到）
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || '我的每日', { body: d.body || '', tag: d.tag || 'daily', renotify: true, icon: '/daily/icon-180.png', data: { day: d.day || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const day = (e.notification.data && e.notification.data.day) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(c => new URL(c.url).pathname.startsWith('/daily/'));
    if (c) { c.postMessage({ day }); return c.focus(); }
    return self.clients.openWindow('/daily/' + (day ? '?d=' + day : ''));
  }));
});
