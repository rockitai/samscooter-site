/*! Accessibility menu (RockIT) — self-contained, no dependencies, no cookies (localStorage only).
 * Usage: <script src="/js/a11y-widget.js" defer data-statement="/accessibility" data-side="right"></script>
 *   data-statement  link to the accessibility statement (default /accessibility)
 *   data-side       "right" | "left" (default right; use left if WhatsApp sits bottom-right)
 *   data-bottom     distance from the bottom in px (default 20)
 *   data-bottom-mobile  distance from the bottom on screens up to 640px (e.g. above a fixed bottom bar)
 * Features: text size, high contrast, grayscale, highlight links, readable font, stop animations,
 * big cursor, keyboard focus highlight, reset. Esc closes, focus is trapped while open and returns to the button.
 * It complements real WCAG fixes in the code; it does not replace them.
 */
(function () {
  if (window.__a11yWidget) return; window.__a11yWidget = true;
  var me = document.currentScript || document.querySelector('script[src*="a11y-widget"]');
  var ds = (me && me.dataset) || {};
  var STATEMENT = ds.statement || '/accessibility';
  var SIDE = ds.side === 'left' ? 'left' : 'right';
  var BOTTOM = parseInt(ds.bottom || '20', 10);
  var BOTTOM_M = ds.bottomMobile ? parseInt(ds.bottomMobile, 10) : null;
  var KEY = 'a11y-widget-v1';
  var st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  var root = document.documentElement;

  var css = '' +
    '#a11yw-btn{position:fixed;' + SIDE + ':20px;bottom:' + BOTTOM + 'px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:2px solid #fff;background:#0b57d0;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35);padding:0}' +
    '#a11yw-btn svg{width:30px;height:30px}' +
    '#a11yw-btn:focus-visible,#a11yw-panel :focus-visible{outline:3px solid #ffbf00;outline-offset:2px}' +
    '#a11yw-panel{position:fixed;' + SIDE + ':20px;bottom:' + (BOTTOM + 62) + 'px;z-index:2147483001;width:min(320px,calc(100vw - 40px));max-height:calc(100vh - ' + (BOTTOM + 90) + 'px);overflow:auto;background:#fff;color:#111;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:14px;font:15px/1.4 system-ui,Arial,sans-serif;direction:rtl;text-align:right}' +
    '#a11yw-panel[hidden]{display:none}' +
    '#a11yw-panel h2{margin:0 0 10px;font-size:18px;display:flex;justify-content:space-between;align-items:center;color:#111}' +
    '#a11yw-panel .a11yw-x{background:none;border:0;font-size:22px;cursor:pointer;color:#111;width:36px;height:36px}' +
    '#a11yw-panel .a11yw-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#a11yw-panel button.a11yw-o{border:2px solid #c9ced6;background:#f6f7f9;color:#111;border-radius:10px;padding:10px 6px;min-height:48px;cursor:pointer;font:inherit;font-size:14px}' +
    '#a11yw-panel button.a11yw-o[aria-pressed="true"]{border-color:#0b57d0;background:#e3ecfd;font-weight:700}' +
    '#a11yw-panel .a11yw-size{grid-column:1/-1;display:flex;gap:8px;align-items:center;justify-content:space-between}' +
    '#a11yw-panel .a11yw-size button{flex:1}' +
    '#a11yw-panel .a11yw-f{margin-top:10px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
    '#a11yw-panel .a11yw-f a{color:#0b57d0;text-decoration:underline}' +
    // Filters go on body's children, not on html/body: a filtered ancestor would pin position:fixed elements (this menu, WhatsApp) to it.
    'html.a11yw-contrast body>*:not(#a11yw-btn):not(#a11yw-panel):not(script):not(style){filter:contrast(1.35)}' +
    'html.a11yw-gray body>*:not(#a11yw-btn):not(#a11yw-panel):not(script):not(style){filter:grayscale(1)}' +
    'html.a11yw-contrast.a11yw-gray body>*:not(#a11yw-btn):not(#a11yw-panel):not(script):not(style){filter:grayscale(1) contrast(1.35)}' +
    'html.a11yw-links a{text-decoration:underline!important;outline:2px dashed #ffbf00!important;outline-offset:2px}' +
    'html.a11yw-font body,html.a11yw-font body *:not(svg):not(svg *){font-family:Arial,Helvetica,sans-serif!important;letter-spacing:.02em!important;word-spacing:.08em!important}' +
    'html.a11yw-still *,html.a11yw-still *:before,html.a11yw-still *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}' +
    'html.a11yw-cursor,html.a11yw-cursor *{cursor:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M4 2l15 11-7 1 4 8-3 1-4-8-5 5z%27 fill=%27black%27 stroke=%27white%27 stroke-width=%271.5%27/%3E%3C/svg%3E") 4 2,auto!important}' +
    'html.a11yw-focus *:focus{outline:4px solid #ffbf00!important;outline-offset:3px!important}' +
    '#a11yw-btn,#a11yw-panel{filter:none}' +
    (BOTTOM_M != null ? '@media (max-width:640px){#a11yw-btn{bottom:calc(' + BOTTOM_M + 'px + env(safe-area-inset-bottom,0px))}#a11yw-panel{bottom:calc(' + (BOTTOM_M + 62) + 'px + env(safe-area-inset-bottom,0px));max-height:calc(100vh - ' + (BOTTOM_M + 90) + 'px)}}' : '');

  var OPTS = [
    ['contrast', 'ניגודיות גבוהה'], ['gray', 'גווני אפור'], ['links', 'הדגשת קישורים'], ['font', 'גופן קריא'],
    ['still', 'עצירת אנימציות'], ['cursor', 'סמן גדול'], ['focus', 'הדגשת פוקוס'],
  ];

  function apply() {
    OPTS.forEach(function (o) { root.classList.toggle('a11yw-' + o[0], !!st[o[0]]); });
    var z = Math.max(0, Math.min(5, st.size | 0));
    root.style.fontSize = z ? (100 + z * 10) + '%' : '';
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  function build() {
    var s = document.createElement('style'); s.id = 'a11yw-css'; s.textContent = css; document.head.appendChild(s);
    var btn = document.createElement('button');
    btn.id = 'a11yw-btn'; btn.type = 'button';
    btn.setAttribute('aria-label', 'תפריט נגישות'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11yw-panel');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4" r="2" fill="currentColor"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5m0 0l-3.5 6.5M12 15l3.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var p = document.createElement('div');
    p.id = 'a11yw-panel'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'false'); p.setAttribute('aria-labelledby', 'a11yw-t'); p.setAttribute('lang', 'he'); p.setAttribute('dir', 'rtl');
    p.innerHTML = '<h2 id="a11yw-t">תפריט נגישות <button type="button" class="a11yw-x" aria-label="סגירת תפריט הנגישות">✕</button></h2>' +
      '<div class="a11yw-g">' +
      '<div class="a11yw-size" role="group" aria-label="גודל טקסט"><button type="button" class="a11yw-o" data-a="minus">הקטנת טקסט</button><button type="button" class="a11yw-o" data-a="plus">הגדלת טקסט</button></div>' +
      OPTS.map(function (o) { return '<button type="button" class="a11yw-o" data-t="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join('') +
      '<button type="button" class="a11yw-o" data-a="reset">איפוס הגדרות</button>' +
      '</div><div class="a11yw-f"><a href="' + STATEMENT.replace(/"/g, '&quot;') + '">הצהרת נגישות</a><span aria-live="polite" class="a11yw-live"></span></div>';
    document.body.appendChild(p); document.body.appendChild(btn);

    var live = p.querySelector('.a11yw-live');
    function sync() {
      p.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.t] ? 'true' : 'false'); });
      live.textContent = st.size ? 'גודל טקסט ' + (100 + st.size * 10) + '%' : '';
    }
    function open(v) {
      p.hidden = !v; btn.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) { var f = p.querySelector('button.a11yw-o'); if (f) f.focus(); } else btn.focus();
    }
    btn.addEventListener('click', function () { open(p.hidden); });
    p.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('a11yw-x')) return open(false);
      if (b.dataset.t) st[b.dataset.t] = !st[b.dataset.t];
      if (b.dataset.a === 'plus') st.size = Math.min(5, (st.size | 0) + 1);
      if (b.dataset.a === 'minus') st.size = Math.max(0, (st.size | 0) - 1);
      if (b.dataset.a === 'reset') st = {};
      apply(); sync();
    });
    document.addEventListener('keydown', function (e) {
      if (p.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); open(false); return; }
      if (e.key === 'Tab') {
        var f = p.querySelectorAll('button, a[href]'); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    document.addEventListener('click', function (e) { if (!p.hidden && !p.contains(e.target) && e.target !== btn && !btn.contains(e.target)) open(false); });
    sync();
  }

  apply();
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
