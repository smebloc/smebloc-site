#!/usr/bin/env node
/* SMEbloc build script. No dependencies.
 *
 *   node scripts/build.mjs                 build into dist/ using site.config.json
 *   node scripts/build.mjs --strict        same, but exit with an error if anything required for launch is missing
 *   node scripts/build.mjs --config x.json --out some-dir
 *   node scripts/build.mjs --preview file.html   also write a single-file preview (used for the in-chat preview)
 *
 * The build only writes what the configuration supports. Nothing is invented: with no domain there is no
 * canonical URL, sitemap or social image URL; with no contact details there are no contact buttons.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };

const configPath = path.resolve(ROOT, opt('--config', 'site.config.json'));
const outDir = path.resolve(ROOT, opt('--out', 'dist'));
const previewFile = opt('--preview', '');
const strict = flag('--strict');

const SRC = path.join(ROOT, 'src');
const read = (p) => fs.readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- configuration ---------- */
const raw = JSON.parse(read(configPath));
const warnings = [];   // things that make the site weaker but are not blockers
const missing = [];    // things needed before a real launch

let siteUrl = String(raw.siteUrl || '').trim().replace(/\/+$/, '');
if (siteUrl && !/^https:\/\/[^\s/]+(\/[^\s]*)?$/.test(siteUrl)) { warnings.push(`siteUrl "${siteUrl}" is not a valid https:// address and was ignored.`); siteUrl = ''; }
if (!siteUrl) missing.push('siteUrl (your real https:// domain): needed for the canonical URL, sitemap.xml, Open Graph and Twitter image links.');

let whatsapp = String(raw.whatsappNumber || '').replace(/[^\d]/g, '');
if (whatsapp && (whatsapp.length < 11 || whatsapp.length > 15)) { warnings.push('whatsappNumber should include the country code, for example 919876543210. It was ignored until it does.'); whatsapp = ''; }
const waMessage = String(raw.whatsappMessage || 'Hello SMEbloc, I would like to discuss a software requirement.');

let email = String(raw.email || '').trim();
if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { warnings.push(`email "${email}" is not valid and was ignored.`); email = ''; }

let formEndpoint = String(raw.formEndpoint || '').trim();
if (formEndpoint && !/^https:\/\/\S+$/.test(formEndpoint)) { warnings.push('formEndpoint must be a full https:// URL and was ignored.'); formEndpoint = ''; }

let ga = String(raw.gaMeasurementId || '').trim();
if (ga && !/^G-[A-Z0-9]{4,}$/.test(ga)) { warnings.push('gaMeasurementId should look like G-XXXXXXXXXX and was ignored.'); ga = ''; }

if (!whatsapp) missing.push('whatsappNumber: WhatsApp button and message option are left out until this is set.');
if (!email) missing.push('email: email button and message option are left out until this is set.');
if (!formEndpoint) {
  if (!whatsapp && !email) missing.push('formEndpoint (or a WhatsApp number or email): without one of them the enquiry form cannot deliver anything.');
  else missing.push('formEndpoint (optional, recommended): without it the form opens WhatsApp or the email app with the enquiry filled in instead of delivering it straight to your inbox.');
}
if (!ga) missing.push('gaMeasurementId (optional): analytics events are ready but nothing is recorded until a property is configured.');

const mode = formEndpoint ? 'api' : (whatsapp || email) ? 'compose' : 'none';

/* ---------- data ---------- */
const services = JSON.parse(read(path.join(SRC, 'data/services.json')));
const faq = JSON.parse(read(path.join(SRC, 'data/faq.json')));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const faqExtra = whatsapp && email ? ' You can also message us on WhatsApp or write to us by email.' : whatsapp ? ' You can also message us on WhatsApp.' : email ? ' You can also write to us by email.' : '';
const faqItems = faq.items.map((i) => ({ q: i.q, a: i.a.replace('{{FAQ_CONTACT_EXTRA}}', faqExtra) }));

const serviceGroups = services.groups.map((g) =>
`          <div class="grp" data-pv="${g.id}" style="--gc:var(--${g.color})">
            <h3>${esc(g.title)}</h3>
            <ul class="svc-items">
${g.items.map((it) => `              <li class="svc-item"><h4>${esc(it.name)}</h4><p>${esc(it.desc)}</p></li>`).join('\n')}
            </ul>
          </div>`).join('\n');

const faqHtml = faqItems.map((i) => `        <details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join('\n');

const reach = (whatsapp || email) ? `        <div class="reach">
${whatsapp ? `          <a class="btn wa" href="https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}" target="_blank" rel="noopener" data-track="whatsapp_click">WhatsApp us</a>\n` : ''}${email ? `          <a class="btn out" href="mailto:${esc(email)}" data-track="email_click">Email ${esc(email)}</a>\n` : ''}        </div>` : '';

const formNotice = mode === 'none'
  ? '        <p class="notice" role="note">This form is not connected to an inbox yet. Enquiries cannot be delivered until a form endpoint, WhatsApp number or email is set in site.config.json.</p>'
  : '';
const formButtons = mode === 'compose'
  ? [whatsapp ? '          <button class="btn wa" type="submit" data-via="whatsapp">Send on WhatsApp</button>' : '', email ? '          <button class="btn" type="submit" data-via="email">Send by email</button>' : ''].filter(Boolean).join('\n')
  : '          <button class="btn" type="submit">Send enquiry</button>';
const formTag = formEndpoint ? `method="post" action="${esc(formEndpoint)}"` : 'method="post"';

const siteConfigJson = JSON.stringify({ mode, formEndpoint, whatsapp, email }).replace(/</g, '\\u003c');

/* ---------- SEO ---------- */
const TITLE = 'SMEbloc | Custom Software for Manufacturing & SMEs';
const DESC = 'SMEbloc builds customized manufacturing software, business management systems, workflow automation solutions, and web applications for small and medium enterprises.';
const hasOg = fs.existsSync(path.join(SRC, 'assets/og-image.png'));
const img = siteUrl && hasOg ? `${siteUrl}/assets/og-image.png` : '';
const IMG_ALT = 'SMEbloc: custom software for manufacturing businesses. Simple Operations. Enterprise Scale.';
const seo = [
  siteUrl ? `<link rel="canonical" href="${esc(siteUrl)}/">` : '',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="SMEbloc">',
  `<meta property="og:title" content="${esc(TITLE)}">`,
  `<meta property="og:description" content="${esc(DESC)}">`,
  siteUrl ? `<meta property="og:url" content="${esc(siteUrl)}/">` : '',
  img ? `<meta property="og:image" content="${esc(img)}">` : '',
  img ? '<meta property="og:image:width" content="1200">' : '',
  img ? '<meta property="og:image:height" content="630">' : '',
  img ? `<meta property="og:image:alt" content="${esc(IMG_ALT)}">` : '',
  `<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}">`,
  `<meta name="twitter:title" content="${esc(TITLE)}">`,
  `<meta name="twitter:description" content="${esc(DESC)}">`,
  img ? `<meta name="twitter:image" content="${esc(img)}">` : '',
  img ? `<meta name="twitter:image:alt" content="${esc(IMG_ALT)}">` : ''
].filter(Boolean).join('\n');
if (!siteUrl) warnings.push('No siteUrl: canonical link, og:url, social image and sitemap.xml were not generated.');
if (siteUrl && !hasOg) warnings.push('src/assets/og-image.png is missing, so no social preview image was added.');

const base = siteUrl ? siteUrl + '/' : '';
const orgId = base + '#organization';
const org = {
  '@type': 'Organization', '@id': orgId, name: 'SMEbloc',
  slogan: 'Simple Operations. Enterprise Scale.',
  description: 'Custom software for manufacturing businesses and small and medium enterprises.'
};
if (siteUrl) org.url = siteUrl + '/';
if (siteUrl && fs.existsSync(path.join(SRC, 'assets/logo-square.png'))) org.logo = siteUrl + '/assets/logo-square.png';
if (email) org.email = email;
if (whatsapp) org.contactPoint = [{ '@type': 'ContactPoint', contactType: 'sales', telephone: '+' + whatsapp, availableLanguage: ['English'] }];
const primary = services.groups.filter((g) => !g.secondary).flatMap((g) => g.items);
const graph = [
  org,
  Object.assign({ '@type': 'WebSite', '@id': base + '#website', name: 'SMEbloc', inLanguage: 'en', publisher: { '@id': orgId } }, siteUrl ? { url: siteUrl + '/' } : {}),
  ...primary.map((s) => ({ '@type': 'Service', '@id': base + '#service-' + slug(s.name), name: s.name, serviceType: s.name, description: s.desc, provider: { '@id': orgId } })),
  { '@type': 'FAQPage', mainEntity: faqItems.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) }
];
const jsonld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

const analytics = ga
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');</script>`
  : '';

/* ---------- fill the template ---------- */
function fill(html) {
  return html
    .replace('{{SEO_TAGS}}', seo)
    .replace('{{JSONLD}}', jsonld)
    .replace('{{ANALYTICS}}', analytics)
    .replace('{{SERVICE_GROUPS}}', serviceGroups)
    .replace('{{FAQ_ITEMS}}', faqHtml)
    .replace('{{REACH}}', reach)
    .replace('method="post" action="{{FORM_ACTION}}"', formTag)
    .replace('{{FORM_NOTICE}}', formNotice)
    .replace('{{FORM_BUTTONS}}', formButtons)
    .replace('{{SITE_CONFIG}}', siteConfigJson)
    .replace('{{YEAR}}', String(new Date().getFullYear()));
}
const template = read(path.join(SRC, 'index.html'));
const html = fill(template);
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('Unfilled placeholder left in index.html: ' + html.match(/\{\{[A-Z_]+\}\}/)[0]);

/* ---------- write dist ---------- */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, f.name), b = path.join(to, f.name);
    f.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}
fs.rmSync(outDir, { recursive: true, force: true });
copyDir(path.join(SRC, 'assets'), path.join(outDir, 'assets'));
fs.writeFileSync(path.join(outDir, 'index.html'), html);
if (siteUrl && /^https:\/\/[^/]+$/.test(siteUrl)) fs.writeFileSync(path.join(outDir, 'CNAME'), siteUrl.replace('https://', '') + '\n');
fs.writeFileSync(path.join(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''));
if (siteUrl) {
  const d = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${esc(siteUrl)}/</loc>\n    <lastmod>${d}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`);
}

/* ---------- optional single-file preview (for the in-chat artifact) ---------- */
if (previewFile) {
  const css = read(path.join(SRC, 'assets/css/styles.css'));
  const js = ['core', 'hero', 'previews', 'demos', 'ui'].map((n) => read(path.join(SRC, `assets/js/${n}.js`))).join('\n');
  const fonts = template.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]+)">/)[1].replace(/&amp;/g, '&');
  const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'))
    .replace(/<script src="[^"]+" defer><\/script>\s*/g, '')
    .replace(/src="assets\/([a-z-]+\.png)"/g, (m, f) => 'src="data:image/png;base64,' + fs.readFileSync(path.join(SRC, 'assets', f)).toString('base64') + '"');
  const out = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>SMEbloc</title>',
    '<meta name="claude:search" content="Website for SMEbloc, a custom software company for manufacturing businesses and SMEs. A desk of paper slips sorts itself into blocks as you scroll, then services, interactive manufacturing demos (job cards, rejection tracking, stock register, dispatch note, Pareto chart), other-industry concept previews, how we work, why SMEbloc, FAQ and an enquiry form. Carbon-copy slip colours on dark ink. Similar to a scrollytelling agency or software company landing page.">',
    `<link rel="stylesheet" href="${fonts}">`,
    `<style>\n${css}\n</style>`,
    '<script>document.documentElement.className="js"</script>',
    '</head>',
    '<body>',
    body,
    `<script>\n${js}\n</script>`,
    '</body>',
    '</html>'
  ].join('\n');
  fs.writeFileSync(path.resolve(ROOT, previewFile), out);
}

/* ---------- report ---------- */
const kb = (p) => (fs.statSync(p).size / 1024).toFixed(1) + ' KB';
console.log(`Built ${path.relative(ROOT, outDir) || '.'}/  (form mode: ${mode})`);
for (const f of ['index.html', 'assets/css/styles.css', 'assets/js/core.js', 'assets/js/hero.js', 'assets/js/previews.js', 'assets/js/demos.js', 'assets/js/ui.js']) console.log('  ' + f.padEnd(26) + kb(path.join(outDir, f)));
if (warnings.length) { console.log('\nWarnings:'); warnings.forEach((w) => console.log('  - ' + w)); }
if (missing.length) { console.log('\nStill needed before launch:'); missing.forEach((m) => console.log('  - ' + m)); }
if (strict) {
  const blockers = missing.filter((m) => !m.includes('optional'));
  if (blockers.length) { console.error('\n--strict: not ready for production.'); process.exit(1); }
}
