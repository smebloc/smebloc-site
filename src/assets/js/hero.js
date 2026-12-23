/* SMEbloc hero: paper slips scatter on a desk and sort into blocks as you scroll.
   Also: header state, section highlighting in the nav, the How we work line, and the closing wordmark. */
(function () {
  'use strict';
  var S = window.SM, doc = document, root = doc.documentElement;
  var reduce = S.reduce, clamp = S.clamp, lerp = S.lerp, sm = S.sm, eio = S.eio, el = S.el, PAL = S.PAL;
  var mqLand = matchMedia('(min-width:1180px) and (min-aspect-ratio:23/20)');

  var scene = doc.getElementById('top');
  var stage = doc.getElementById('stage');
  var field = doc.getElementById('field');
  var copy = doc.getElementById('says');
  var sayEls = Array.prototype.slice.call(copy.querySelectorAll('.say'));
  var hdr = doc.getElementById('hdr');
  var fab = doc.getElementById('fab');
  var contactSec = doc.getElementById('contact');

  /* Manufacturing is the first column and the main focus; the other trades follow. */
  var SLIPS = [
    { name: 'Manufacturing', items: [['Job card', 'Job cards'], ['Rejection tally', 'Rejections'], ['Stock register', 'Stock'], ['Dispatch note', 'Dispatch']] },
    { name: 'Logistics', items: [['Challan', 'Loads'], ['Trip sheet', 'Trips'], ['Diesel slip', 'Fuel'], ['Delivery proof', 'Proof of delivery']] },
    { name: 'Hotels and restaurants', items: [['Room register', 'Rooms'], ['KOT slip', 'Orders'], ['Housekeeping list', 'Room status'], ['Bill book', 'Billing']] },
    { name: 'Laundry', items: [['Pickup slip', 'Pickups'], ['Garment tag', 'Tracking'], ['Delivery diary', 'Deliveries'], ['Udhaar khata', 'Dues']] },
    { name: 'Salons and parlours', items: [['Appointment diary', 'Bookings'], ['Service card', 'Services'], ['Product stock', 'Stock'], ['Staff commission', 'Commission']] }
  ];
  var rand = S.mulberry32(20261211);

  /* ================= Hero: the desk ================= */
  var slips = [];
  SLIPS.forEach(function (sec, s) {
    sec.items.forEach(function (it, i) {
      var node = el('div', 'slip s' + s);
      var paper = el('div', 'face-paper');
      paper.appendChild(el('div', 'stub'));
      paper.appendChild(el('div', 'hand', it[0]));
      var scr = el('div', 'scribbles');
      for (var j = 0; j < 3; j++) {
        var b = el('span');
        b.style.width = (38 + rand() * 50) + '%';
        b.style.transform = 'rotate(' + ((rand() - .5) * 2.4).toFixed(2) + 'deg)';
        scr.appendChild(b);
      }
      paper.appendChild(scr);
      if ((s + i) % 2 === 0) paper.appendChild(el('div', 'ring'));
      var block = el('div', 'face-block');
      block.appendChild(el('div', 'mod', it[1]));
      var bars = el('div', 'bars');
      [100, 72, 88].forEach(function (w) { var sp = el('span'); sp.style.width = w + '%'; bars.appendChild(sp); });
      block.appendChild(bars);
      node.appendChild(paper); node.appendChild(block);
      field.appendChild(node);
      var cand = []; for (var c = 0; c < 14; c++) cand.push([rand(), rand()]);
      slips.push({
        el: node, paper: paper, block: block, s: s, i: i,
        a0: .16 + ((s * 4 + i) / 19) * .19 + rand() * .015, ad: .30,
        k0: .60 + s * .03, kd: .16,
        cand: cand, rot: (rand() - .5) * 50, sc: .9 + rand() * .25, ph: rand() * 6.28,
        cx: 0, cy: 0
      });
    });
  });
  var heads = SLIPS.map(function (sec, s) { var h = el('div', 'colhead' + (s === 0 ? ' main' : ''), sec.name); field.appendChild(h); return h; });

  var W = 0, H = 0, L = {};
  var words = [], meas = null;
  slips.forEach(function (sl) { sl.paper.querySelector('.hand').textContent.split(/\s+/).forEach(function (w) { if (w && words.indexOf(w) < 0) words.push(w); }); });
  /* widest handwritten word, in em, measured in whichever font actually loaded */
  function widestWordEm() {
    if (!meas) {
      meas = doc.createElement('span');
      meas.setAttribute('aria-hidden', 'true');
      meas.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-family:var(--hand);font-weight:600;font-size:100px';
      doc.body.appendChild(meas);
    }
    var mx = 0;
    words.forEach(function (w) { meas.textContent = w; mx = Math.max(mx, meas.getBoundingClientRect().width); });
    return mx / 100;
  }
  function heroLayout() {
    var cs = getComputedStyle(stage);
    var padL = parseFloat(cs.paddingLeft) || 16, padR = parseFloat(cs.paddingRight) || 16;
    var sr = stage.getBoundingClientRect(); W = sr.width; H = sr.height;
    if (!W || !H) return;
    var r = copy.getBoundingClientRect();
    var tx = r.left - sr.left, ty = r.top - sr.top, tw = r.width, th = r.height;
    var land = mqLand.matches;
    L.land = land;
    if (land) {
      L.areaX0 = padL + tw + Math.max(40, padL);
      L.areaW = W - padR - L.areaX0;
      L.gapC = 12; L.gapLoose = 14; L.gapTight = 3;
      L.sw = (L.areaW - 4 * L.gapC) / 5;
      L.areaY0 = 96; L.areaH = H - L.areaY0 - 36;
      L.sh = Math.max(60, Math.min((L.areaH - 3 * L.gapLoose) / 4, L.sw * 1.28));
      L.headY = L.areaY0 + (L.areaH - (4 * L.sh + 3 * L.gapTight)) / 2 - 24;
    } else {
      L.gapLoose = 10; L.gapTight = 3; L.hh = 18;
      L.areaY0 = ty + th + 18; L.areaH = H - L.areaY0 - 14;
      L.pitch = L.areaH / 5;
      L.sw = (W - padL - padR - 3 * L.gapLoose) / 4;
      L.sh = Math.max(38, Math.min(L.pitch - L.hh - 4, L.sw * 1.05));
    }
    var fs = clamp(Math.min(L.sw * .17, L.sh * .2, (L.sw * .84 - 2) / widestWordEm()), 9, 30);
    var fs2 = Math.max(10, Math.min(20, L.sh * .115, L.sw * .14));
    slips.forEach(function (sl) {
      var n = sl.el.style;
      n.width = L.sw + 'px'; n.height = L.sh + 'px';
      n.setProperty('--fs', fs + 'px'); n.setProperty('--fs2', fs2 + 'px');
      n.setProperty('--ring', (L.sh * .26) + 'px');
      n.setProperty('--sg', Math.max(3, L.sh * .045) + 'px');
      n.setProperty('--s3', L.sh < 90 ? 'none' : 'block');
    });
    var res = land ? { x0: 0, y0: ty - 24, x1: tx + tw + 24, y1: ty + th + 24 } : { x0: 0, y0: 0, x1: W, y1: ty + th + 10 };
    slips.forEach(function (sl) {
      var x = 0, y = 0, ok = false;
      for (var c = 0; c < sl.cand.length && !ok; c++) {
        var u = sl.cand[c];
        x = lerp(-.12 * L.sw, W - .88 * L.sw, u[0]);
        y = land ? lerp(70, H - .9 * L.sh, u[1]) : lerp(res.y1, H - .9 * L.sh, u[1]);
        ok = !(x < res.x1 && x + L.sw > res.x0 && y < res.y1 && y + L.sh > res.y0);
      }
      if (!ok) {
        var u2 = sl.cand[0];
        x = land ? lerp(res.x1, W - .88 * L.sw, u2[0]) : lerp(-.12 * L.sw, W - .88 * L.sw, u2[0]);
        y = land ? lerp(70, H - .9 * L.sh, u2[1]) : lerp(res.y1, H - .9 * L.sh, u2[1]);
      }
      sl.cx = x; sl.cy = y;
    });
    var hs = land ? 13 : 11;
    heads.forEach(function (h, s) {
      var p = gridPose(s, 0, 1);
      h.style.fontSize = hs + 'px';
      h.dataset.x = p.x; h.dataset.y = land ? L.headY : (L.areaY0 + s * L.pitch + L.hh - 15);
    });
  }
  function gridPose(s, i, k) {
    var gap = lerp(L.gapLoose, L.gapTight, k);
    if (L.land) {
      var colH = 4 * L.sh + 3 * gap;
      var top = L.areaY0 + (L.areaH - colH) / 2;
      return { x: L.areaX0 + s * (L.sw + L.gapC), y: top + i * (L.sh + gap) };
    }
    var rowW = 4 * L.sw + 3 * gap;
    return { x: (W - rowW) / 2 + i * (L.sw + gap), y: L.areaY0 + s * L.pitch + L.hh };
  }
  var DESK = [201, 204, 197], INKRGB = [15, 19, 39], lastG = -1;
  function put(node, enter, leave) {
    var o = enter * (1 - leave);
    node.style.opacity = o.toFixed(3);
    node.style.transform = 'translateY(' + ((1 - enter) * 12 - leave * 12).toFixed(1) + 'px)';
    node.style.visibility = o < .01 ? 'hidden' : 'visible';
  }
  function heroUpdate(d, t) {
    if (!W) return;
    var g = sm(.62, .82, d);
    if (Math.abs(g - lastG) > .002 || lastG < 0) {
      lastG = g;
      root.style.setProperty('--bg', 'rgb(' + Math.round(lerp(DESK[0], INKRGB[0], g)) + ',' + Math.round(lerp(DESK[1], INKRGB[1], g)) + ',' + Math.round(lerp(DESK[2], INKRGB[2], g)) + ')');
      root.style.setProperty('--fg', g > .5 ? '#ECEEE6' : '#0F1327');
      root.style.setProperty('--hc', g > .5 ? '#93A5FF' : '#1B2D9E');
    }
    put(sayEls[0], 1, sm(.10, .20, d));
    put(sayEls[1], sm(.20, .30, d), sm(.56, .66, d));
    put(sayEls[2], sm(.78, .88, d), 0);
    for (var n = 0; n < slips.length; n++) {
      var sl = slips[n];
      var a = eio(clamp((d - sl.a0) / sl.ad));
      var k = eio(clamp((d - sl.k0) / sl.kd));
      var gp = gridPose(sl.s, sl.i, k);
      var live = 1 - a;
      var bx = Math.sin(t / 1300 + sl.ph) * 5 * live, by = Math.cos(t / 1700 + sl.ph * 1.3) * 5 * live, br = Math.sin(t / 2100 + sl.ph) * 1.2 * live;
      var x = lerp(sl.cx + bx, gp.x, a), y = lerp(sl.cy + by, gp.y, a);
      var rot = lerp(sl.rot + br, 0, a), sc = lerp(sl.sc, 1, a);
      sl.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      sl.paper.style.opacity = (1 - k).toFixed(3);
      /* manufacturing blocks end at full strength, the other trades a little quieter */
      sl.block.style.opacity = (k * (sl.s === 0 ? 1 : .8)).toFixed(3);
      sl.el.style.zIndex = a > .99 ? 1 : 2 + (n % 7);
    }
    for (var s = 0; s < heads.length; s++) {
      var ks = eio(clamp((d - (.60 + s * .03)) / .16));
      heads[s].style.opacity = ks.toFixed(3);
      heads[s].style.transform = 'translate(' + (+heads[s].dataset.x).toFixed(1) + 'px,' + (+heads[s].dataset.y).toFixed(1) + 'px)';
    }
  }

  /* ================= Closing wordmark: blocks assemble into SMEbloc ================= */
  var GL = {
    S: [".XXXX", "X....", ".XXX.", "....X", "XXXX."],
    M: ["X...X", "XX.XX", "X.X.X", "X...X", "X...X"],
    E: ["XXXXX", "X....", "XXXX.", "X....", "XXXXX"],
    b: ["X....", "X....", "XXXX.", "X...X", "XXXX."],
    l: ["XX...", ".X...", ".X...", ".X...", "XXX.."],
    o: [".XXX.", "X...X", "X...X", "X...X", ".XXX."],
    c: [".XXXX", "X....", "X....", "X....", ".XXXX"]
  };
  var word = doc.getElementById('word');
  var wblocks = [], wr = S.mulberry32(77);
  function closeBuild() {
    word.innerHTML = ''; wblocks = [];
    var ww = word.clientWidth || 600;
    var lines = innerWidth >= 700 ? ['SMEbloc'] : ['SME', 'bloc'];
    var maxCols = 0; lines.forEach(function (ln) { maxCols = Math.max(maxCols, ln.length * 5 + (ln.length - 1)); });
    var cell = Math.min(34, ww / (maxCols + (maxCols - 1) * .14)), gap = cell * .14, step = cell + gap;
    var lineH = 5 * step - gap, lineGap = cell * .9, total = lines.length * lineH + (lines.length - 1) * lineGap;
    word.style.setProperty('--wh', total + 'px');
    var palette = [PAL.y, PAL.p, PAL.b, PAL.w, PAL.g];
    lines.forEach(function (ln, lni) {
      var lineW = (ln.length * 5 + (ln.length - 1)) * step - gap, ox = (ww - lineW) / 2, oy = lni * (lineH + lineGap);
      ln.split('').forEach(function (ch, ci) {
        var g = GL[ch];
        for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
          if (g[r][c] !== 'X') continue;
          var b = el('div', 'wb'); b.style.width = b.style.height = cell + 'px'; b.style.borderRadius = Math.max(2, cell * .14) + 'px'; b.style.background = palette[ci % 5];
          word.appendChild(b);
          wblocks.push({ e: b, fx: ox + (ci * 6 + c) * step, fy: oy + r * step, sx: wr() * (ww - cell), sy: wr() * (total - cell), rot: (wr() - .5) * 160, d0: .04 + ((ci * 6 + c) / maxCols) * .4 });
        }
      });
    });
  }
  function closeUpdate(d) {
    wblocks.forEach(function (b) {
      var a = eio(clamp((d - b.d0) / .38));
      b.e.style.transform = 'translate(' + lerp(b.sx, b.fx, a).toFixed(1) + 'px,' + lerp(b.sy, b.fy, a).toFixed(1) + 'px) rotate(' + lerp(b.rot, 0, a).toFixed(1) + 'deg)';
    });
  }

  /* ================= Scroll wiring ================= */
  var scenes = [
    { sec: scene, update: heroUpdate, tgt: 0, disp: 0, vis: true, last: -1, calc: function () {
        var r = scene.getBoundingClientRect(), len = Math.max(1, r.height - stage.offsetHeight);
        return clamp((stick - r.top) / len);
      } },
    { sec: word, update: closeUpdate, tgt: 0, disp: 0, vis: true, last: -1, calc: function () {
        var r = word.getBoundingClientRect();
        return clamp((innerHeight * .96 - r.top) / (innerHeight * .5));
      } }
  ];
  var heroScene = scenes[0];
  var stick = 0;

  /* How we work: the line draws and the slips turn into blocks as the steps scroll in */
  var steps = doc.getElementById('steps');
  var stepEls = steps ? Array.prototype.slice.call(steps.children) : [];
  function processUpdate() {
    if (!steps) return;
    var p = 1;
    if (!reduce) {
      var r = steps.getBoundingClientRect(), vh = innerHeight;
      p = clamp((vh * .8 - r.top) / (Math.min(r.height, vh * .6) + vh * .1));
    }
    steps.style.setProperty('--p', p.toFixed(3));
    stepEls.forEach(function (st, i) { st.classList.toggle('on', p >= (i / (stepEls.length - 1)) * .9 + .04); });
  }

  function chrome() {
    hdr.classList.toggle('solid', heroScene.tgt > .985 || reduce);
    var cr = contactSec.getBoundingClientRect();
    fab.classList.toggle('show', heroScene.tgt > .97 && cr.top > innerHeight * .55);
  }

  function layoutAll() {
    stick = parseFloat(getComputedStyle(stage).top) || 0;
    heroLayout();
    closeBuild();
  }
  function refresh(forceAll) {
    scenes.forEach(function (sc) {
      sc.tgt = reduce ? 1 : sc.calc();
      if (forceAll || !sc.vis) { if (forceAll || sc.tgt !== sc.last) { sc.disp = sc.tgt; sc.last = sc.tgt; sc.update(sc.disp, 0); } }
    });
    processUpdate();
    chrome();
  }
  var runner = {
    step: function (ts, dt) {
      var any = false;
      scenes.forEach(function (sc) {
        if (!sc.vis) return;
        any = true;
        sc.disp += (sc.tgt - sc.disp) * (1 - Math.exp(-dt / 120));
        if (Math.abs(sc.tgt - sc.disp) < .0003) sc.disp = sc.tgt;
        sc.last = sc.disp;
        sc.update(sc.disp, ts);
      });
      return any;
    }
  };
  function kick() { if (!reduce) S.loop.add(runner); }

  if (reduce) scene.classList.add('static');
  layoutAll();
  refresh(true);
  if (!reduce) {
    var tick = 0;
    addEventListener('scroll', function () {
      if (tick) return;
      tick = requestAnimationFrame(function () { tick = 0; refresh(false); kick(); });
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      scenes.forEach(function (sc) {
        sc.vis = false;
        new IntersectionObserver(function (es) { sc.vis = es[0].isIntersecting; if (sc.vis) kick(); }, { rootMargin: '120px' }).observe(sc.sec);
      });
    }
    kick();
  }
  var rz = 0;
  addEventListener('resize', function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { layoutAll(); refresh(true); }); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { layoutAll(); refresh(true); });

  /* ---------- nav: mark the section in view ---------- */
  var links = {};
  Array.prototype.forEach.call(doc.querySelectorAll('#nav a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var cur = null;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = links[e.target.id];
        if (a === cur) return;
        if (cur) cur.removeAttribute('aria-current');
        cur = a || null;
        if (cur && cur.className.indexOf('nav-cta') < 0) cur.setAttribute('aria-current', 'true'); else cur = null;
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-nav]'), function (s) { io.observe(s); });
  }

  S.hero = { relayout: function () { layoutAll(); refresh(true); } };
})();
