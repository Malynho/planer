// Nexday – Service Worker v2
const CACHE_NAME = 'nexday-v2';

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

// ── Scheduled notifications via SW ──
// Receives SCHEDULE_NOTIFICATIONS message with array of {title, body, tag, msUntil}
self.addEventListener('message', event => {
  const data = event.data;
  if(!data) return;

  if(data.type === 'SCHEDULE_NOTIFICATIONS'){
    // Cancel old timers not possible in SW, but SW restarts are rare
    (data.notifications||[]).forEach(n => {
      if(n.msUntil <= 0) return;
      setTimeout(()=>{
        self.registration.showNotification(n.title, {
          body: n.body,
          icon: n.icon || '/icon-192.png',
          badge: n.icon || '/icon-192.png',
          tag: n.tag,
          requireInteraction: false,
          vibrate: [200, 100, 200],
          data: { url: n.url || '/' },
          actions: [
            { action: 'open',    title: '📅 Öffnen'    },
            { action: 'dismiss', title: '✕ Schließen'  }
          ]
        });
      }, n.msUntil);
    });
  }

  // Legacy single message support
  if(data.type === 'SHOW_NOTIFICATION'){
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || '/icon-192.png',
      badge: data.icon || '/icon-192.png',
      tag: data.tag,
      requireInteraction: false,
      vibrate: [200,100,200]
    });
  }
});

// ── Notification click ──
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if(event.action === 'dismiss') return;
  const url = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
      for(const c of list){
        if('focus' in c) return c.focus();
      }
      return clients.openWindow(url);
    })
  );
});
