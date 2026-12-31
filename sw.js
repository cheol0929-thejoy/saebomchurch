/* 새봄교회 홈페이지 서비스 워커 — build_site.py 가 만든다(손으로 고치지 않는다). CEO 지시 2026-11-23 PWA (R1 수정 반영).
   판 번호 V = 사이트의 모든 파일(이 파일 제외) 내용의 해시이므로 어떤 파일이든 바뀌면 V 가 바뀌고, 새 판이 켜질 때 옛 저장소(미리 저장분+쓰다가 저장한 것)를 통째로 지운다.
   HTML·CSS·JS·manifest = 네트워크 먼저(4초 안에 답이 없거나 오류 응답이면 저장본; 저장본이 없으면 오류 응답 그대로(404.html 등), 인터넷이 아예 안 될 때만 HTML 은 offline.html) ·
   그림·글꼴 = 저장본을 먼저 보여 주고 뒤에서 새로 받아 둔다 · 다른 주소(유튜브·지도 등)는 손대지 않는다.
   자동 업데이트(2026-12-19): 페이지(HTML)는 브라우저 HTTP 저장본(GitHub Pages max-age 600초)을 건너뛰고 서버에 확인한다(no-cache) — 새 판이 바로 보이고, 그림·CSS·JS 주소에는 ?v=<내용 해시>가 붙어 있어 바뀐 파일은 주소부터 다르다. */
var V="saebom-site-9a34311eea";
var PRE=["./", "index.html", "welcome.html", "about.html", "greeting.html", "worship.html", "sermons.html", "news.html", "nextgen.html", "directions.html", "organization.html", "privacy.html", "terms.html", "legal.html", "en.html", "offline.html", "manifest.webmanifest", "assets/theme.css?v=e47139217b", "assets/fonts/fonts.css?v=28a1961cb5", "assets/mark.svg?v=0153944dbc", "assets/pwa.js?v=be2999a102", "assets/og/home.jpg?v=1f181b54d9", "assets/icons/icon-192.png?v=1aa56a5915", "assets/icons/icon-512.png?v=edd2b56f08", "assets/icons/apple-touch-icon.png?v=191c0e494d", "assets/icons/favicon-48.png?v=d797067faa", "assets/icons/favicon-32.png?v=2e18bb572a", "assets/icons/favicon-16.png?v=bd3e2496de", "assets/icons/icon.svg?v=ced6d0e8b4", "assets/photo/meadow-640.webp?v=46c014421d", "assets/photo/meadow-1024.webp?v=a72ab21ff0", "assets/photo/meadow-1600.webp?v=7e6de21219", "assets/photo/pastor-600.webp?v=9eddf21c56", "assets/photo/pastor-1200.webp?v=8b5583a28f", "assets/photo/pastorsq-400.webp?v=693c41805b", "assets/photo/pastorsq-800.webp?v=67cbdd12b7", "assets/og/greeting.jpg?v=50dbc87d10", "assets/popup/popup.js?v=b8cb22d616", "assets/popup/newyear.jpg?v=33fa380848", "assets/popup/thanks0103.jpg?v=a44e3f508d", "assets/apps/saebom-192.png?v=a8a34fd480", "assets/apps/achim-192.png?v=67272370a2", "assets/swipe.js?v=8264ee4b2d", "assets/home2027.css?v=b5e916727f", "assets/home2027.js?v=10ef1f3233", "assets/photo/sky2027-tall.webp?v=c8a1d691c4"];
var WAIT=4000;
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(PRE.map(function(u){return new Request(u,{cache:"reload"});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k.indexOf("saebom-site-")===0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
function put(r,res){if(res&&res.ok&&res.type==="basic"){var c=res.clone();caches.open(V).then(function(ca){ca.put(r,c);});}}
function netFirst(r,html){var opt=html?{ignoreSearch:true}:undefined;
  return new Promise(function(done){var over=false,failed=null;
    function cached(net){return caches.match(r,opt).then(function(m){return m||(html&&net?caches.match("offline.html"):null);});}
    var t=setTimeout(function(){caches.match(r,opt).then(function(m){if(m&&!over){over=true;done(m);}});},WAIT);
    fetch(html?new Request(r.url,{cache:"no-cache",credentials:"same-origin"}):r).then(function(res){if(res.ok){put(r,res);if(!over){over=true;clearTimeout(t);done(res);}return;}failed=res;throw 0;})
      .catch(function(){clearTimeout(t);if(over)return;cached(!failed).then(function(m){if(over)return;over=true;done(m||failed||Response.error());});});});}
function cacheThenUpdate(r){return caches.match(r).then(function(m){var n=fetch(r).then(function(res){put(r,res);return res;});if(m){n.catch(function(){});return m;}return n;});}
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==self.location.origin)return;
  var html=r.mode==="navigate"||(r.headers.get("accept")||"").indexOf("text/html")>=0;
  if(html||/\.(css|js|webmanifest|html|json)$/.test(u.pathname)){e.respondWith(netFirst(r,html));return;}
  e.respondWith(cacheThenUpdate(r));});
