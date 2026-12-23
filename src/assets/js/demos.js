/* SMEbloc manufacturing demos: five small working screens that share one set of sample data.
   Everything here is sample data held in the page. Nothing is sent anywhere. */
(function () {
  'use strict';
  var S = window.SM, doc = document, esc = S.esc, fmt = S.fmt;
  var app = doc.getElementById('app');
  if (!app) return;

  /* ---------- sample data ---------- */
  var PARTS = ['Bracket B-204', 'Housing H-310', 'Shaft S-118', 'Flange F-075'];
  var DEFECTS = ['Burr', 'Crack', 'Size off', 'Scratch', 'Porosity'];
  var VEHICLES = ['Truck A', 'Truck B', 'Tempo'];
  var state = {
    jobs: [
      { id: 'JC-1038', part: 'Flange F-075', planned: 300, made: 300, started: true, dispatched: true },
      { id: 'JC-1039', part: 'Shaft S-118', planned: 400, made: 400, started: true, dispatched: false },
      { id: 'JC-1040', part: 'Bracket B-204', planned: 500, made: 320, started: true, dispatched: false },
      { id: 'JC-1041', part: 'Housing H-310', planned: 250, made: 90, started: true, dispatched: false },
      { id: 'JC-1042', part: 'Bracket B-204', planned: 600, made: 0, started: false, dispatched: false }
    ],
    jcNo: 1042,
    rej: { 'Burr': 42, 'Crack': 26, 'Size off': 16, 'Scratch': 9, 'Porosity': 5 },
    log: [
      { t: '11:40', job: 'JC-1040', defect: 'Size off', qty: 3 },
      { t: '10:05', job: 'JC-1041', defect: 'Crack', qty: 2 },
      { t: '09:12', job: 'JC-1040', defect: 'Burr', qty: 4 }
    ],
    stock: [
      { item: 'MS sheet 2 mm', unit: 'kg', qty: 1240, min: 500, max: 2000, step: 100 },
      { item: 'Plating chemical', unit: 'l', qty: 85, min: 100, max: 300, step: 20 },
      { item: 'M8 fasteners', unit: 'pcs', qty: 5200, min: 2000, max: 8000, step: 500 },
      { item: 'Packing cartons', unit: 'pcs', qty: 640, min: 300, max: 1200, step: 100 },
      { item: 'Cutting oil', unit: 'l', qty: 48, min: 40, max: 120, step: 10 }
    ],
    notes: [{ no: 'DN-2087', job: 'JC-1038', part: 'Flange F-075', qty: 300, vehicle: 'Truck A', date: '09 Dec 2026' }],
    dnNo: 2087,
    msg: {}
  };

  function status(j) { return j.made >= j.planned ? 'Complete' : (j.made > 0 || j.started ? 'In progress' : 'Not started'); }
  function job(id) { for (var i = 0; i < state.jobs.length; i++) if (state.jobs[i].id === id) return state.jobs[i]; return null; }
  function rejTotal() { var n = 0; for (var k in state.rej) n += state.rej[k]; return n; }
  function nowTime() { return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }); }
  function today() { return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function opts(list, sel) { return list.map(function (v) { return '<option' + (v === sel ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join(''); }
  function stageOf(view) { return doc.querySelector('#p-' + view + ' .demo-stage'); }

  var current = 'jobs';
  function use(view, action) { S.trackOnce('demo-' + view, 'demo_interaction', { demo: 'manufacturing_' + view, action: action }); }
  function paint(view, focusKey) {
    var st = stageOf(view);
    if (!st) return;
    st.innerHTML = RENDER[view]();
    if (focusKey) {
      var f = st.querySelector('[data-key="' + focusKey + '"]') || st.querySelector('[data-id="' + focusKey.replace(/^[a-z]+-/, '') + '"]');
      if (f) f.focus();
    }
  }
  function note(view, text) { state.msg[view] = text; }

  /* ---------- views ---------- */
  var RENDER = {};

  RENDER.jobs = function () {
    var open = 0, done = 0, made = 0;
    state.jobs.forEach(function (j) { status(j) === 'Complete' ? done++ : open++; made += j.made; });
    var h = '<div class="kpis"><div class="kpi"><b>' + open + '</b><span>Open jobs</span></div><div class="kpi"><b>' + done + '</b><span>Completed</span></div><div class="kpi"><b>' + fmt(made) + '</b><span>Pieces made</span></div></div>';
    h += '<ul class="jobs">' + state.jobs.map(function (j) {
      var st = status(j), pct = Math.round(j.made / j.planned * 100);
      var chip = st === 'Complete' ? 'ok' : st === 'In progress' ? 'run' : '';
      var act;
      if (st === 'Not started') act = '<button class="sbtn" type="button" data-act="start" data-id="' + j.id + '" data-key="start-' + j.id + '">Start job</button>';
      else if (st === 'In progress') act = '<button class="sbtn" type="button" data-act="add" data-id="' + j.id + '" data-key="add-' + j.id + '" aria-label="Add 50 pieces to ' + j.id + '">Add 50 pieces</button>';
      else act = '<span class="chip ' + (j.dispatched ? '' : 'run') + '">' + (j.dispatched ? 'Dispatched' : 'Ready to dispatch') + '</span>';
      return '<li class="jc" data-id="' + j.id + '" tabindex="-1"><div class="jc-top"><span class="jc-id">' + j.id + '</span><span class="chip ' + chip + '">' + st + '</span></div>' +
        '<p class="jc-part">' + esc(j.part) + '</p>' +
        '<div class="meter" role="img" aria-label="' + pct + ' percent complete"><i style="width:' + pct + '%"></i></div>' +
        '<div class="jc-nums"><span>Made <b>' + fmt(j.made) + '</b></span><span>Planned ' + fmt(j.planned) + '</span></div>' +
        '<div class="acts">' + act + '</div></li>';
    }).join('') + '</ul>';
    h += '<form class="newjob" data-form="newjob" novalidate><label class="fld grow">Part<select class="in" name="part">' + opts(PARTS) + '</select></label>' +
      '<label class="fld">Quantity<input class="in" name="qty" type="number" min="10" max="5000" step="10" value="200" inputmode="numeric"></label>' +
      '<button class="sbtn fill" type="submit" data-key="newjob">Create job card</button></form>';
    h += '<p class="msg" role="status" aria-live="polite">' + esc(state.msg.jobs || '') + '</p>';
    return h;
  };

  RENDER.rejections = function () {
    var total = rejTotal(), top = DEFECTS.slice().sort(function (a, b) { return state.rej[b] - state.rej[a]; })[0];
    var h = '<div class="kpis"><div class="kpi"><b>' + fmt(total) + '</b><span>Rejected this week</span></div><div class="kpi"><b>' + esc(top) + '</b><span>Top cause</span></div></div>';
    h += '<form class="rej-form" data-form="rej" novalidate>' +
      '<label class="fld">Job card<select class="in" name="job">' + opts(state.jobs.filter(function (j) { return status(j) !== 'Not started'; }).map(function (j) { return j.id; })) + '</select></label>' +
      '<label class="fld">Defect<select class="in" name="defect">' + opts(DEFECTS) + '</select></label>' +
      '<label class="fld">Quantity<input class="in" name="qty" type="number" min="1" max="500" value="3" inputmode="numeric"></label>' +
      '<button class="sbtn fill" type="submit" data-key="rej">Log rejection</button></form>';
    h += '<p class="msg" role="status" aria-live="polite">' + esc(state.msg.rejections || '') + '</p>';
    h += '<ul class="log" aria-label="Recent rejections">' + state.log.slice(0, 6).map(function (r, i) {
      return '<li' + (i === 0 && state.msg.fresh ? ' class="fresh"' : '') + '><time>' + r.t + '</time><span>' + esc(r.defect) + ' on ' + r.job + '</span><b>' + r.qty + ' pcs</b></li>';
    }).join('') + '</ul>';
    return h;
  };

  RENDER.stock = function () {
    var low = state.stock.filter(function (s) { return s.qty < s.min; }).length;
    var h = '<div class="kpis"><div class="kpi"><b>' + state.stock.length + '</b><span>Items tracked</span></div><div class="kpi"><b>' + low + '</b><span>Below minimum</span></div></div>';
    h += '<ul class="stk">' + state.stock.map(function (s, i) {
      var isLow = s.qty < s.min, pct = Math.min(100, Math.round(s.qty / s.max * 100));
      return '<li class="' + (isLow ? 'is-low' : '') + '"><div class="stk-name">' + esc(s.item) + '<small>Minimum ' + fmt(s.min) + ' ' + s.unit + '</small></div>' +
        '<div class="stk-q"><span><b>' + fmt(s.qty) + '</b> ' + s.unit + (isLow ? ' <span class="chip low">Low</span>' : '') + '</span><div class="meter" role="img" aria-label="' + pct + ' percent of capacity"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="acts"><button class="sbtn" type="button" data-act="issue" data-i="' + i + '" data-key="issue-' + i + '" aria-label="Issue ' + s.step + ' ' + s.unit + ' of ' + esc(s.item) + '">Issue ' + fmt(s.step) + '</button>' +
        '<button class="sbtn" type="button" data-act="recv" data-i="' + i + '" data-key="recv-' + i + '" aria-label="Receive ' + s.step + ' ' + s.unit + ' of ' + esc(s.item) + '">Receive ' + fmt(s.step) + '</button></div></li>';
    }).join('') + '</ul>';
    h += '<p class="msg" role="status" aria-live="polite">' + esc(state.msg.stock || '') + '</p>';
    return h;
  };

  function noteCard(n) {
    return '<div class="dn"><div class="dn-h"><span class="dn-no">' + n.no + '</span><span>' + n.date + '</span></div>' +
      '<dl><dt>Customer</dt><dd>Sample customer</dd><dt>Job card</dt><dd>' + n.job + '</dd><dt>Part</dt><dd>' + esc(n.part) + '</dd><dt>Quantity</dt><dd>' + fmt(n.qty) + ' pcs</dd><dt>Vehicle</dt><dd>' + esc(n.vehicle) + '</dd></dl>' +
      '<span class="stamp">Dispatched</span></div>';
  }
  RENDER.dispatch = function () {
    var ready = state.jobs.filter(function (j) { return status(j) === 'Complete' && !j.dispatched; });
    var h = '<div class="dispatch"><div>';
    if (ready.length) {
      h += '<form data-form="dn"><label class="fld">Completed job card<select class="in" name="job">' + opts(ready.map(function (j) { return j.id; })) + '</select></label>' +
        '<label class="fld" style="margin-top:12px">Vehicle<select class="in" name="vehicle">' + opts(VEHICLES) + '</select></label>' +
        '<p style="margin:14px 0 0"><button class="sbtn fill" type="submit" data-key="dn">Create dispatch note</button></p></form>';
    } else {
      h += '<p class="app-intro" style="margin:0">No completed job card is waiting. Finish a job in the Job cards tab, then come back to dispatch it.</p>';
    }
    h += '<p class="msg" role="status" aria-live="polite">' + esc(state.msg.dispatch || '') + '</p>';
    h += '<ul class="dn-list" aria-label="Earlier dispatch notes">' + state.notes.slice(1, 5).map(function (n) { return '<li>' + n.no + ', ' + esc(n.part) + ', ' + fmt(n.qty) + ' pcs</li>'; }).join('') + '</ul>';
    h += '</div>' + noteCard(state.notes[0]) + '</div>';
    return h;
  };

  RENDER.analysis = function () {
    var total = rejTotal(), rows = DEFECTS.map(function (d) { return { n: d, v: state.rej[d] }; }).sort(function (a, b) { return b.v - a.v; });
    var W = 560, X0 = 14, X1 = 506, Y0 = 26, Y1 = 262, PH = Y1 - Y0, n = rows.length, slot = (X1 - X0) / n, bw = slot * .6;
    var cum = 0, pts = [], bars = '', labels = '', vital = [], hit = false;
    rows.forEach(function (r, i) {
      var before = cum / total; cum += r.v;
      var cx = X0 + slot * i + slot / 2, h = r.v / total * PH, y = cum / total * PH;
      var isVital = before < .7;
      if (isVital) vital.push(r);
      bars += '<rect class="bar' + (state.msg.pulse === r.n ? ' pulse' : '') + '" x="' + (cx - bw / 2).toFixed(1) + '" y="' + (Y1 - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + (isVital ? '#E6CB55' : 'rgba(236,238,230,.34)') + '"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (Y1 - h - 7).toFixed(1) + '" text-anchor="middle" font-size="16" font-weight="650" fill="#ECEEE6">' + r.v + '</text>';
      labels += '<text x="' + cx.toFixed(1) + '" y="' + (Y1 + 22) + '" text-anchor="middle" font-size="14" fill="rgba(236,238,230,.78)">' + esc(r.n) + '</text>';
      pts.push([cx, Y1 - y]);
    });
    var line = '<polyline points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="#ECEEE6" stroke-width="2.5" stroke-linejoin="round"/>' +
      pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#ECEEE6"/>'; }).join('');
    var y80 = Y1 - .8 * PH;
    var axis = '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + Y1 + '" y2="' + Y1 + '" stroke="rgba(236,238,230,.5)"/>' +
      '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y80.toFixed(1) + '" y2="' + y80.toFixed(1) + '" stroke="rgba(236,238,230,.4)" stroke-dasharray="4 5"/>' +
      '<text x="' + (X1 + 8) + '" y="' + (y80 + 5).toFixed(1) + '" font-size="14" fill="rgba(236,238,230,.78)">80%</text>' +
      '<text x="' + (X1 + 8) + '" y="' + (Y1 + 5) + '" font-size="14" fill="rgba(236,238,230,.78)">0%</text>' +
      '<text x="' + (X1 + 8) + '" y="' + (Y0 + 5) + '" font-size="14" fill="rgba(236,238,230,.78)">100%</text>';
    var pct = Math.round(vital.reduce(function (a, r) { return a + r.v; }, 0) / total * 100);
    var names = vital.map(function (r) { return r.n; });
    var sentence = (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + ' make up ' + pct + '% of the ' + fmt(total) + ' rejections logged this week.';
    return '<svg class="pareto" viewBox="0 0 ' + W + ' 292" role="img" aria-label="Pareto chart of rejections by cause. ' + esc(sentence) + '">' + axis + bars + line + labels + '</svg>' +
      '<p class="insight" aria-live="polite">' + esc(sentence) + '</p>' +
      '<p class="note">Log a rejection in the Rejection tracking tab and this chart changes. Bars show counts; the line shows the running share of all rejections.</p>';
  };

  /* ---------- actions ---------- */
  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'start' || act === 'add') {
      var j = job(b.getAttribute('data-id'));
      if (!j) return;
      if (act === 'start') { j.started = true; note('jobs', j.id + ' started.'); }
      else { j.made = Math.min(j.planned, j.made + 50); note('jobs', j.id + (j.made >= j.planned ? ' is complete and ready to dispatch.' : ': ' + fmt(j.made) + ' of ' + fmt(j.planned) + ' made.')); }
      use('jobs', act);
      paint('jobs', status(j) === 'Complete' ? j.id : (act === 'start' ? 'add-' + j.id : 'add-' + j.id));
    } else if (act === 'issue' || act === 'recv') {
      var s = state.stock[+b.getAttribute('data-i')];
      if (!s) return;
      if (act === 'issue') {
        var out = Math.min(s.step, s.qty);
        s.qty -= out; note('stock', 'Issued ' + fmt(out) + ' ' + s.unit + ' of ' + s.item + '.' + (s.qty < s.min ? ' Now below the minimum.' : ''));
      } else { s.qty += s.step; note('stock', 'Received ' + fmt(s.step) + ' ' + s.unit + ' of ' + s.item + '.'); }
      use('stock', act);
      paint('stock', b.getAttribute('data-key'));
    }
  });

  app.addEventListener('submit', function (e) {
    var f = e.target.closest ? e.target.closest('form[data-form]') : null;
    if (!f) return;
    e.preventDefault();
    var kind = f.getAttribute('data-form'), d = new FormData(f);
    if (kind === 'newjob') {
      var qty = parseInt(d.get('qty'), 10);
      if (!(qty >= 10 && qty <= 5000)) { note('jobs', 'Enter a quantity between 10 and 5,000.'); paint('jobs', 'newjob'); return; }
      state.jcNo++;
      var id = 'JC-' + state.jcNo;
      state.jobs.push({ id: id, part: String(d.get('part')), planned: qty, made: 0, started: false, dispatched: false });
      note('jobs', id + ' created for ' + fmt(qty) + ' pieces of ' + d.get('part') + '.');
      use('jobs', 'create');
      paint('jobs', 'start-' + id);
    } else if (kind === 'rej') {
      var q = parseInt(d.get('qty'), 10), df = String(d.get('defect')), jb = String(d.get('job'));
      if (!(q >= 1 && q <= 500)) { note('rejections', 'Enter a quantity between 1 and 500.'); state.msg.fresh = false; paint('rejections', 'rej'); return; }
      state.rej[df] = (state.rej[df] || 0) + q;
      state.log.unshift({ t: nowTime(), job: jb, defect: df, qty: q });
      note('rejections', 'Logged ' + q + ' x ' + df + ' against ' + jb + '. The Rejection analysis chart has updated.');
      state.msg.fresh = true; state.msg.pulse = df;
      use('rejections', 'log');
      paint('rejections', 'rej');
    } else if (kind === 'dn') {
      var jj = job(String(d.get('job')));
      if (!jj) return;
      state.dnNo++;
      state.notes.unshift({ no: 'DN-' + state.dnNo, job: jj.id, part: jj.part, qty: jj.made, vehicle: String(d.get('vehicle')), date: today() });
      jj.dispatched = true;
      note('dispatch', 'DN-' + state.dnNo + ' created for ' + jj.id + '.');
      use('dispatch', 'create');
      paint('dispatch', 'dn');
    }
  });

  /* ---------- tabs ---------- */
  var VIEWS = ['jobs', 'rejections', 'stock', 'dispatch', 'analysis'];
  var tablist = app.querySelector('[role="tablist"]');
  var ready = false;
  SM.tabs(tablist, function (i) {
    current = VIEWS[i];
    state.msg.fresh = false;
    paint(current);
    if (current === 'analysis') state.msg.pulse = null;
    if (ready) S.trackOnce('demo-tab-' + current, 'demo_interaction', { demo: 'manufacturing_' + current, action: 'open' });
  });
  ready = true;
  S.demoState = state;
})();
