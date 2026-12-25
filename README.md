# Nord Digital Agency

Bulgarian-first agency website with a separate, fully rendered English version. Static HTML, CSS and JavaScript; no runtime framework or tracking. Page assets are local; submitting the enquiry form makes an HTTPS request to FormSubmit for email delivery.

## Preview

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:4173. Bulgarian: `/`. English: `/en/`.

The generated HTML and optimized assets are committed project files, so preview does not require rebuilding.

## Editing

- `scripts/content.mjs`: all copy in both languages and contact settings.
- `scripts/build.mjs`: shared page template and SEO generation.
- `styles.css`: brand colors, layout, responsive rules and animations.
- `site.js`: menu, dialogs and direct enquiry submission with pending, success and error states.
- `assets/logo.svg`: reusable vector wordmark. `assets/favicon.svg`: compact N mark.
- `BRAND.md`: visual identity guidance.
- `assets/GENERATIONS.md`: image provenance and exact generation prompts.

After changing copy or the template, run `npm.cmd run build`. It refreshes both language pages and creates `dist/`, containing only public website files. Deploy **the contents of `dist/`**, not the source folder.

To regenerate image encodings or local fonts from source assets: `node scripts/assets.mjs`. Original generated PNGs are kept in `assets/originals/` and are excluded from `dist/`.

## Contact behaviour

The current email is `nordagency.business@gmail.com`, configured once at the top of `scripts/content.mjs`. Change it there and rebuild.

The enquiry form POSTs directly to `https://formsubmit.co/ajax/RECIPIENT` over HTTPS. No email password, API secret or custom server is needed. The email contains the visitor's name, email, business, selected service, message, preferred call time and page language. Reply-To is set to the visitor's email. No automatic reply is sent to the visitor and no appointment is booked.

The submit button and inputs are disabled while sending. A confirmed successful provider response shows the thank-you state and clears the form. Server rejection, invalid responses, network errors or a 20-second timeout preserve the inputs and offer retry/direct email. The browser does not automatically retry, avoiding unintended duplicate messages. Success confirms acceptance by FormSubmit, not proof of inbox delivery.

A hidden honeypot and FormSubmit's own filtering provide basic spam handling. CAPTCHA is disabled for this AJAX flow. The form does not persist personal data in browser storage; only submission sends the details to the provider. The provider documents a 30-day submission archive. The privacy page describes this processing and links to the provider policy.

**Activation:** the recipient must click **Activate Form** in FormSubmit's confirmation email. The owner completed activation for the local preview on 25 December 2026, and confirmed receiving the subsequent test enquiry. Changing recipient requires activation again. After deploying to a real domain, submit one clearly labelled test from that domain and complete any activation request it triggers.

To deliberately trigger the setup email with the preview server running: `node scripts/activate-form.mjs`. After activating, `node scripts/activate-form.mjs --verify` sends one labelled test enquiry. These commands send real messages and are never run by `npm test`. Set `PREVIEW_URL` to use another site URL. Direct email links remain available independently.

Provider documentation: [FormSubmit](https://formsubmit.co/), [AJAX and fields](https://formsubmit.co/documentation), [activation and delivery help](https://formsubmit.co/help).

When a real booking URL is available, set `contact.bookingUrl` to an HTTPS booking link and rebuild. General conversation buttons then lead to that calendar, while service-specific enquiries keep the email form. Phone is deliberately omitted until provided.

## Production setup

The current build is a preview and deliberately has `noindex` plus `Disallow: /`. No domain was supplied. To create a public, indexable build, set the actual domain:

```powershell
$env:SITE_URL = 'https://YOUR-ACTUAL-DOMAIN'
npm.cmd run build
```

This adds canonical URLs, Bulgarian/English/x-default alternates, absolute social image URLs, organization URL, a two-page sitemap and crawlable robots.txt. Deploy `dist/` to a static host serving HTTPS. The `_headers` file provides caching and security headers for hosts that support that format; configure equivalent headers elsewhere. Enable the host's Brotli/gzip compression.

Before public launch, fill in the real operator/company and hosting details in the privacy copy, confirm delivery from the public domain and connect a booking calendar if wanted. The current privacy page explains the form's actual use of FormSubmit; it is not a completed company-specific legal notice. The `_headers` Content Security Policy explicitly permits connections and form submissions to `https://formsubmit.co`.

To return to a preview build:

```powershell
Remove-Item Env:SITE_URL -ErrorAction SilentlyContinue
npm.cmd run build
```

## Checks

```powershell
npx.cmd playwright install chromium
npm.cmd test
```

Twelve browser tests cover both languages, local asset loading, absence of external requests before submission, automated accessibility, validation, Unicode delivery payloads, the production Content Security Policy, duplicate prevention, success, provider rejection, network failure, malformed responses, timeout, honeypot, retry, focus restoration, mobile menu, project dialogs, FAQ, responsive widths and useful content without JavaScript. All test delivery requests are intercepted; the automated suite sends no real emails.

With the preview server running:

```powershell
node scripts/preview.mjs
node scripts/audit.mjs
```

Screenshots, browser metrics and a Lighthouse HTML report are saved to `.tmp/`. See `VALIDATION.md` for the measured baseline and its limits.
