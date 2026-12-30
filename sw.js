// เปลี่ยนเลขเวอร์ชันนี้เมื่ออัปโหลดไฟล์ใหม่ เพื่อให้เครื่องผู้ใช้โหลดของใหม่
const V = 'sched-v15';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                       // การบันทึก (POST) ไปที่ Apps Script ตรง ๆ เสมอ
  if (u.origin === location.origin) {                    // ไฟล์ของแอพ: ลองเน็ตก่อน ไม่ได้ค่อยใช้ของที่เก็บไว้
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {   // ฟอนต์: ใช้ของเก่าก่อน แล้วอัปเดตเบื้องหลัง
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const f = fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => m);
      return m || f;
    })));
  }
});
