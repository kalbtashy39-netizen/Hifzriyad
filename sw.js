/* عامل الخدمة: يحفظ ملفات الموقع على الجهاز ليفتح ويعمل دون إنترنت.
   عند تحديث مجلد lib أو الأيقونات غيّر رقم الإصدار أدناه. */
var VERSION = 'hifz-v1';
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./lib/fonts/fonts.css",
  "./lib/fonts/amiri-arabic-400-normal.woff2",
  "./lib/fonts/amiri-arabic-700-normal.woff2",
  "./lib/fonts/amiri-latin-400-normal.woff2",
  "./lib/fonts/amiri-latin-700-normal.woff2",
  "./lib/fonts/tajawal-arabic-400-normal.woff2",
  "./lib/fonts/tajawal-arabic-500-normal.woff2",
  "./lib/fonts/tajawal-arabic-700-normal.woff2",
  "./lib/fonts/tajawal-arabic-800-normal.woff2",
  "./lib/fonts/tajawal-latin-400-normal.woff2",
  "./lib/fonts/tajawal-latin-500-normal.woff2",
  "./lib/fonts/tajawal-latin-700-normal.woff2",
  "./lib/fonts/tajawal-latin-800-normal.woff2",
  "./lib/firebase/firebase-app-compat.js",
  "./lib/firebase/firebase-auth-compat.js",
  "./lib/firebase/firebase-firestore-compat.js",
  "./lib/firebase/firebase-app-check-compat.js"
];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){
    return Promise.all(CORE.map(function(u){ return c.add(new Request(u, { cache: 'reload' })).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; /* قاعدة البيانات وخوادم Google لا تمر من هنا */
  var page = req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);
  if (page) {
    /* الصفحة: من الإنترنت أولًا لتصل التحديثات، ومن الجهاز إن انقطع الاتصال */
    e.respondWith(fetch(req).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function(c){ c.put('./index.html', copy); }); }
      return res;
    }).catch(function(){
      return caches.match('./index.html').then(function(r){ return r || caches.match('./'); });
    }));
    return;
  }
  /* المكتبات والخطوط والأيقونات: من الجهاز أولًا */
  e.respondWith(caches.match(req).then(function(r){
    return r || fetch(req).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function(c){ c.put(req, copy); }); }
      return res;
    });
  }));
});
