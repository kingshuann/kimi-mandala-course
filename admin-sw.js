// 光之村後台的手機通知（2026-12-21）：客人傳訊息來就跳通知，圖示顯示待回人數
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var jobs = [self.registration.showNotification(d.title || '光之村後台', { body: d.body || '', tag: d.tag || 'msg', renotify: true, icon: '/img/admin-icon-180.png?v=2', badge: '/img/admin-icon-180.png?v=2', data: { url: d.url || '/admin.html' } })];
  // 2026-12-22：通知來時順便叫開著的後台馬上刷新對話（不用等）
  jobs.push(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ refresh: 1 }); }); }));
  if (self.navigator && 'setAppBadge' in self.navigator) jobs.push(d.badge ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge());
  e.waitUntil(Promise.all(jobs).catch(function () {}));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/admin.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf('/admin.html') >= 0) { cs[i].postMessage({ go: url }); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
