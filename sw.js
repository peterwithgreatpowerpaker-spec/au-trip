// 改了 index.html 后把版本号 +1，手机端下次联网打开就会更新
const VERSION = 'V10-1';  // 与 Excel 行程版本号一致（如 V10）；同一版行程只改界面时记为 V10.1、V10.2…
const SHELL = `shell-${VERSION}`;
const TILES = 'tiles';
const MAX_TILES = 3000;
const SHELL_FILES = ['./', 'index.html', 'app.css', 'manifest.json', 'icon-180.png', 'icon-192.png',
  'vendor/leaflet.css', 'vendor/leaflet.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

const isTile = url => /mt\d\.google\.com\/vt|arcgisonline\.com\/ArcGIS\/rest\/services/.test(url);

// 节流：最多 60 秒清理一次（之前每存一张瓦片都遍历整个缓存，越用越卡）
let lastTrim = 0;
async function trimTiles() {
  const now = Date.now();
  if (now - lastTrim < 60000) return;
  lastTrim = now;
  const c = await caches.open(TILES);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;

  // 地图瓦片：缓存优先（看过的区域离线也能显示）
  if (isTile(url)) {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') { c.put(req, res.clone()); trimTiles(); }
        return res;
      } catch (err) { return hit || Response.error(); }
    }));
    return;
  }

  // 本站文件：网络优先（保证拿到最新版），断网回退缓存
  if (new URL(url).origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(SHELL).then(c => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  }
});
