/* SMEbloc interface: mobile menu, FAQ tracking and the enquiry form. */
(function () {
  'use strict';
  var S = window.SM, doc = document, cfg = S.cfg || {};

  /* ---------- mobile menu ---------- */
  var hdr = doc.getElementById('hdr'), btn = doc.getElementById('menu-btn'), nav = doc.getElementById('nav');
  function setMenu(open) {
    hdr.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Close' : 'Menu';
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(!hdr.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hdr.classList.contains('open')) { setMenu(false); btn.focus(); } });
    addEventListener('resize', function () { if (innerWidth >= 1020) setMenu(false); });
  }

  /* ---------- FAQ analytics ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.faq details'), function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) S.track('faq_open', { label: d.querySelector('summary').textContent.trim().slice(0, 80) });
    });
  });

  /* ---------- enquiry form ---------- */
  var form = doc.getElementById('enquiry');
  if (!form) return;
  var status = doc.getElementById('form-status');
  form.noValidate = true;

  var RULES = [
    { id: 'f-name', err: 'e-name', test: function (v) { return v.trim().length >= 2 || 'Enter your full name.'; } },
    { id: 'f-company', err: 'e-company', test: function (v) { return v.trim().length >= 2 || 'Enter your company name.'; } },
    { id: 'f-mobile', err: 'e-mobile', test: function (v) { return /^\+?\d{10,14}$/.test(v.replace(/[\s\-().]/g, '')) || 'Enter a valid mobile number, for example 98765 43210.'; } },
    { id: 'f-email', err: 'e-email', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address, for example name@company.com.'; } },
    { id: 'f-industry', err: 'e-industry', test: function (v) { return !!v || 'Choose your industry.'; } },
    { id: 'f-need', err: 'e-need', test: function (v) { return !!v || 'Choose what software you need.'; } },
    { id: 'f-problem', err: 'e-problem', test: function (v) { return v.trim().length >= 10 || 'Describe the problem in a sentence or two.'; } }
  ];
  RULES.forEach(function (r) { r.el = doc.getElementById(r.id); r.msg = doc.getElementById(r.err); });

  function check(r, quiet) {
    var res = r.test(r.el.value), ok = res === true;
    r.el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!quiet) { r.msg.hidden = ok; r.msg.textContent = ok ? '' : res; }
    return ok;
  }
  RULES.forEach(function (r) {
    r.el.addEventListener('blur', function () { if (r.el.value || r.el.getAttribute('aria-invalid') === 'true') check(r); });
    r.el.addEventListener('input', function () { if (r.el.getAttribute('aria-invalid') === 'true') check(r); });
    r.el.addEventListener('change', function () { if (r.el.getAttribute('aria-invalid') === 'true') check(r); });
  });

  function setStatus(text, cls) { status.className = cls || ''; status.textContent = text; }
  function summary() {
    var lines = ['New enquiry from the SMEbloc website', ''];
    [['Name', 'f-name'], ['Company', 'f-company'], ['Mobile', 'f-mobile'], ['Email', 'f-email'], ['Industry', 'f-industry'], ['Software needed', 'f-need'], ['Problem', 'f-problem']].forEach(function (p) {
      lines.push(p[0] + ': ' + doc.getElementById(p[1]).value.trim());
    });
    return lines.join('\n');
  }
  function altContact() { return cfg.whatsapp || cfg.email ? ', or contact us on ' + (cfg.whatsapp && cfg.email ? 'WhatsApp or email' : cfg.whatsapp ? 'WhatsApp' : 'email') : ''; }

  function showThanks() {
    form.classList.add('sent');
    var t = doc.createElement('div');
    t.className = 'thanks'; t.setAttribute('role', 'status'); t.tabIndex = -1;
    t.innerHTML = '<h3>Thank you</h3><p>Your enquiry has been sent. We will get back to you on the mobile number or email you gave.</p><button class="btn" type="button">Send another enquiry</button>';
    form.appendChild(t);
    t.querySelector('button').addEventListener('click', function () {
      form.reset(); form.classList.remove('sent'); t.remove(); setStatus('');
      RULES.forEach(function (r) { r.el.setAttribute('aria-invalid', 'false'); r.msg.hidden = true; });
      RULES[0].el.focus();
    });
    t.focus();
  }

  function sendApi(submitBtn) {
    var label = submitBtn.textContent;
    submitBtn.disabled = true; submitBtn.textContent = 'Sending...';
    setStatus('');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(cfg.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json().catch(function () { return {}; }); })
      .then(function () { S.track('generate_lead', { method: 'form' }); showThanks(); })
      .catch(function () { setStatus('Sorry, your enquiry could not be sent. Please try again' + altContact() + '.', 'bad'); })
      .then(function () { clearTimeout(timer); submitBtn.disabled = false; submitBtn.textContent = label; });
  }

  function compose(via) {
    var text = summary();
    if (via === 'whatsapp' && cfg.whatsapp) {
      var url = 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener');
      S.track('generate_lead', { method: 'whatsapp_prefill' });
      setStatus('Your enquiry is ready in WhatsApp. Press send there to complete it.', 'good');
    } else if (cfg.email) {
      location.href = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent('New enquiry from the SMEbloc website') + '&body=' + encodeURIComponent(text);
      S.track('generate_lead', { method: 'email_prefill' });
      setStatus('Your enquiry is ready in your email app. Press send there to complete it.', 'good');
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var trap = form.elements['_gotcha'];
    if (trap && trap.value) return;
    var firstBad = null;
    RULES.forEach(function (r) { if (!check(r) && !firstBad) firstBad = r.el; });
    if (firstBad) { setStatus('Please correct the highlighted fields.', 'bad'); firstBad.focus(); return; }
    setStatus('');
    var submitter = e.submitter || form.querySelector('[type="submit"]');
    if (cfg.mode === 'api') sendApi(submitter);
    else if (cfg.mode === 'compose') compose(submitter && submitter.getAttribute('data-via'));
    else setStatus('Not sent. This form is not connected to an inbox yet.', 'bad');
  });
})();
