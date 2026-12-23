# SMEbloc website

Static site, no framework and no runtime dependencies. `src/` is the source of truth. `scripts/build.mjs` (Node 18+) turns it into a deployable `dist/` folder.

## Folder layout

```
site.config.json        real business details (edit this)
src/index.html          page template (placeholders like {{FAQ_ITEMS}} are filled by the build)
src/data/services.json  the 8 primary and 4 secondary services
src/data/faq.json       the 8 FAQ questions and answers
src/assets/css/         styles.css
src/assets/js/          core.js, hero.js, previews.js, demos.js, ui.js
src/assets/logo.png     logo for header and footer (shown on a light plate, because the logo has a light background)
src/assets/logo-square.png  square logo (512 px) for structured data and the iPhone home-screen icon
src/assets/favicon.png  browser tab icon
src/assets/og-image.png social preview image (1200 x 630)
.github/workflows/deploy.yml  builds and publishes the site to GitHub Pages
scripts/build.mjs       build script
```

## Before launch: fill in site.config.json

| Field | What to enter | If left empty |
|---|---|---|
| `siteUrl` | Your real https domain, no trailing slash, for example `https://yourdomain.com` | No canonical URL, `og:url`, social image links or `sitemap.xml` |
| `whatsappNumber` | Digits only with country code, for example `919876543210` | WhatsApp button and WhatsApp option are left out |
| `email` | Your real business email | Email button and email option are left out |
| `formEndpoint` | An https endpoint that accepts a form POST and returns 2xx, such as a Formspree form URL | Form cannot deliver to an inbox (see below) |
| `gaMeasurementId` | Your Google Analytics 4 ID, like `G-XXXXXXXXXX` (optional) | Nothing is recorded |

Nothing is invented. Any value left empty is simply omitted from the page.

### How the enquiry form behaves

- **`formEndpoint` set:** the form posts to it, shows a thank-you panel on success and an error message on failure. Your inbox receives the fields.
- **No endpoint, but WhatsApp or email set:** the form shows "Send on WhatsApp" and "Send by email". These open a message that is already filled in; the visitor presses send.
- **Nothing set:** the form shows a notice that it is not connected and refuses to pretend it sent anything.

## Build and deploy

```
node scripts/build.mjs --strict
```

`--strict` stops with an error while `siteUrl`, `whatsappNumber` or `email` is missing, so an unfinished site cannot be built by accident. A missing `formEndpoint` or `gaMeasurementId` does not stop it. Without `--strict` you get a warning list instead. The result is in `dist/`. Upload the contents of `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, or your own server).

Options: `--config path.json`, `--out folder`, `--preview file.html` (writes one self-contained file for quick previews).

`robots.txt` is always written. `sitemap.xml` is written only when `siteUrl` is set.

## Publishing on GitHub Pages with your own domain

The workflow in `.github/workflows/deploy.yml` builds the site and publishes it every time you push to `main`.

1. Create the repository (for example `smebloc/smebloc-site`) and upload everything in this folder, including the hidden `.github` folder. If your computer hides it, create the file in GitHub with Add file, Create new file, name `.github/workflows/deploy.yml`, and paste the contents of `deploy.yml`.
2. Repository Settings, Pages, Build and deployment, Source: choose **GitHub Actions**.
3. In the same Pages screen, enter your domain under Custom domain and save. Do this before you add DNS records.
4. At Cloudflare (DNS only, grey cloud) add four `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, and a `CNAME` for `www` pointing to `<your GitHub username>.github.io`.
5. When GitHub shows the DNS check as passed, tick **Enforce HTTPS**. This can take up to 24 hours.

To update the site later, edit the files on GitHub (or upload new ones) and commit to `main`. The site rebuilds in about a minute.

### Email on your own domain

Create the mailbox in Hostinger, then copy the MX, SPF and DKIM records Hostinger shows into Cloudflare DNS, as they are, with the grey cloud (DNS only). Do not also turn on Cloudflare Email Routing for the same domain, because both use MX records.

## Analytics events

Events are sent through `gtag` when `gaMeasurementId` is set, otherwise to `dataLayer` if one exists. Each event is also dispatched as a `smebloc:track` browser event, so any other tool can listen.

| Event | When |
|---|---|
| `cta_hero_contact`, `cta_hero_demos`, `cta_nav_contact`, `cta_fab_contact` | Main call-to-action clicks |
| `whatsapp_click`, `email_click` | Contact buttons |
| `generate_lead` | Form accepted by the endpoint, or WhatsApp or email message prepared |
| `demo_interaction` | Clicks and form use inside the manufacturing demos and previews |
| `faq_open` | An FAQ question is opened |

## Content rules built into the site

- The manufacturing demos and industry previews run on sample data and are labelled "Interactive demo" or "Concept preview". They are not client projects.
- There are no testimonials, client logos, statistics, years of experience or team-size claims. Add them only when they are true and provable.
- Cloud, hosting, backups, security and support terms are not promised anywhere. Describe them only after you have confirmed them.

## Motion and accessibility

- `prefers-reduced-motion` shows the finished state without scroll animation, and previews do not autoplay.
- Without JavaScript the page stays readable: demos, industry panels and the form are all shown as plain content.
- Navigation, tabs (arrow keys, Home, End), FAQ and form are keyboard operable.

## Known limits

- Bricolage Grotesque and Caveat load from Google Fonts. If they fail to load the page falls back to system fonts and measures slip text to fit.
- The demos keep their state in the page only. Refreshing resets them.
