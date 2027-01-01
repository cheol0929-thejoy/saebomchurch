/* 새봄교회 — phone swipe between menu pages (CEO order 2026-12-04 item 5). Swipe left = next menu page, right = previous (menu order).
   Reads the cue bar <nav data-swipe data-prev data-next>. Leaves alone: vertical scroll, horizontal scrollers (tables, maps), form fields,
   text selection, pinch zoom, the screen edges (browser back gesture), the open phone menu and the home card. Plain navigation = browser back works.
   2027-01-01 (owner): every touch screen swipes, iPad upright and sideways too; the cue bar stays phone-only (CSS). Only touch events are read,
   so a mouse or trackpad changes nothing. */
(function () {
  var bar = document.querySelector('[data-swipe]');
  if (!bar || !window.matchMedia) return;
  var mq = window.matchMedia('(max-width: 760px)');
  var SKIP = 'input,textarea,select,[contenteditable],pre,.pop,.nav-m,[data-noswipe]';  /* tables/maps: skipped only when they really scroll sideways (scrollsX) */
  var sx = 0, sy = 0, st = 0, on = false;
  function slide(x) {  /* wider than a phone: the same short slide that theme.css gives phones ('' puts it back) */
    var m = document.querySelector('main');
    if (!m || (x && (mq.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches))) return;
    m.style.transition = x ? 'transform .15s,opacity .15s' : ''; m.style.transform = x ? 'translateX(' + x + 'px)' : ''; m.style.opacity = x ? '.5' : '';
  }
  function selected() { var s = window.getSelection && window.getSelection(); return !!s && String(s) !== ''; }
  function zoomed() { return !!window.visualViewport && window.visualViewport.scale > 1.01; }
  function scrollsX(el) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var o = window.getComputedStyle(el).overflowX;
      if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 1) return true;
    }
    return false;
  }
  document.addEventListener('touchstart', function (e) {
    on = false;
    if (e.touches.length !== 1 || zoomed() || selected()) return;
    var t = e.touches[0], w = window.innerWidth, el = e.target;
    if (t.clientX < 24 || t.clientX > w - 24) return;
    if (el && el.closest && el.closest(SKIP)) return;
    if (scrollsX(el)) return;
    sx = t.clientX; sy = t.clientY; st = Date.now(); on = true;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (on && e.touches.length !== 1) on = false; }, { passive: true });
  document.addEventListener('touchcancel', function () { on = false; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!on) return;
    on = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 800 || Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy) || selected() || zoomed()) return;
    var u = bar.getAttribute(dx < 0 ? 'data-next' : 'data-prev');
    if (u) { document.documentElement.classList.add(dx < 0 ? 'swp-go-x' : 'swp-go-p'); slide(dx < 0 ? -24 : 24); window.location.href = u; }
  }, { passive: true });
  window.addEventListener('pageshow', function () { document.documentElement.classList.remove('swp-go-x', 'swp-go-p'); slide(0); });
})();
