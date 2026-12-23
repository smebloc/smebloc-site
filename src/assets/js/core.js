/* SMEbloc core: shared helpers, analytics hook, animation loop, tabs. */
(function () {
  'use strict';
  var SM = window.SM = window.SM || {};
  var doc = document;

  SM.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  try { SM.cfg = JSON.parse(doc.getElementById('site-config').textContent) || {}; } catch (e) { SM.cfg = {}; }

  /* ---------- math ---------- */
  SM.clamp = function (x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, x)); };
  SM.lerp = function (a, b, t) { return a + (b - a) * t; };
  SM.sm = function (a, b, x) { var t = SM.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  SM.seg = function (q, a, b) { return SM.clamp((q - a) / (b - a)); };
  SM.eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  SM.mulberry32 = function (a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  SM.fmt = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  SM.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- DOM helpers for the artboard mockups (560 x 440 virtual px) ---------- */
  SM.PAL = { y: '#E6CB55', p: '#E8978E', b: '#8FB3DB', w: '#E2E5DC', g: '#98C4A4' };
  SM.C = { INK: '#0F1327', ONINK: '#ECEEE6', SURF: '#181D38', LINE: 'rgba(236,238,230,.22)', LINE2: 'rgba(236,238,230,.5)', DIM: 'rgba(236,238,230,.68)', PEN: '#1B2D9E' };
  SM.el = function (tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  SM.E = function (p, cls, css, txt) { var e = doc.createElement('div'); if (cls) e.className = cls; e.style.cssText = 'position:absolute;' + (css || ''); if (txt !== undefined && txt !== null) e.textContent = txt; p.appendChild(e); return e; };
  SM.T = function (p, txt, x, y, s, w, c, extra) {
    return SM.E(p, '', 'left:' + x + 'px;top:' + y + 'px;font-size:' + s + 'px;font-weight:' + w + ';color:' + c + ';white-space:nowrap;line-height:1.15;' + (extra || ''), txt);
  };
  var NS = 'http://www.w3.org/2000/svg';
  SM.svgBox = function (p) {
    var s = doc.createElementNS(NS, 'svg');
    s.setAttribute('width', 560); s.setAttribute('height', 440); s.setAttribute('viewBox', '0 0 560 440');
    s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none';
    p.appendChild(s); return s;
  };
  SM.sv = function (p, tag, a) { var e = doc.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  SM.plen = function (path) { return path.__L || (path.__L = path.getTotalLength()); };
  SM.drawPath = function (path, f) { var L = SM.plen(path); path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - f); };
  SM.dotAt = function (dot, path, f, on) { var pt = path.getPointAtLength(SM.plen(path) * f); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); dot.setAttribute('opacity', on ? 1 : 0); };
  SM.setTxt = function (e, t) { if (e.__t !== t) { e.__t = t; e.textContent = t; } };

  /* ---------- analytics: works with gtag or dataLayer when the owner has configured one ---------- */
  SM.track = function (name, params) {
    params = params || {};
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
      else if (window.dataLayer && typeof window.dataLayer.push === 'function') window.dataLayer.push(Object.assign({ event: name }, params));
    } catch (e) { /* analytics must never break the page */ }
    try { doc.dispatchEvent(new CustomEvent('smebloc:track', { detail: { name: name, params: params } })); } catch (e) { /* ignore */ }
  };
  var once = {};
  SM.trackOnce = function (key, name, params) { if (once[key]) return; once[key] = 1; SM.track(name, params); };
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-track]') : null;
    if (a) SM.track(a.getAttribute('data-track'), { label: (a.getAttribute('data-label') || a.textContent || '').trim().slice(0, 60) });
  });

  /* ---------- one shared animation loop ---------- */
  SM.loop = (function () {
    var items = [], raf = 0, last = 0;
    function frame(ts) {
      raf = 0;
      var dt = Math.min(64, ts - (last || ts)); last = ts;
      var keep = [];
      for (var i = 0; i < items.length; i++) {
        var o = items[i];
        if (o.step(ts, dt) !== false) keep.push(o); else o.__in = false;
      }
      items = keep;
      if (items.length) raf = requestAnimationFrame(frame); else last = 0;
    }
    return {
      add: function (o) {
        if (!o.__in) { o.__in = true; items.push(o); }
        if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      }
    };
  })();

  /* ---------- accessible tabs (click, arrows, Home/End). Panels are shown with the "on" class. ---------- */
  SM.tabs = function (list, onChange) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute('aria-controls')); });
    function select(i, focus, silent) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].classList.toggle('on', on);
      });
      if (focus) tabs[i].focus();
      if (onChange && !silent) onChange(i, panels[i], tabs[i]);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, j = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j >= 0) { e.preventDefault(); select(j, true); }
      });
    });
    select(0, false, false);
    return { select: select, tabs: tabs, panels: panels };
  };
})();
