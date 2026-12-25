# Validation baseline

Browser validation updated on 25 December 2026 using Chromium via Playwright. The Lighthouse figures below are the 24 December 2026 baseline, measured before direct form delivery was added.

## Browser checks

Twelve automated tests passed. Bulgarian and English content, language switching, local image/font loading, contact modal, required fields, Unicode email payloads, service selection, keyboard dismissal, focus restoration, concept dialogs, native FAQ and mobile menu were exercised. Layout overflow was checked at 320, 375, 390, 768, 1024 and 1440 pixels.

Direct submission was checked with the production Content Security Policy applied. Tests cover a successful provider response, pending input/button disabling, duplicate prevention, provider rejection including missing activation, network failure, malformed JSON, HTTP 503, timeout, reopening while pending, honeypot rejection and retry with preserved inputs. All automated provider requests are intercepted and never send email.

Automated axe WCAG A/AA checks found zero violations on both full language pages and in their contact forms. Page color contrast is checked with reduced motion enabled so a transient entrance fade is not mistaken for a permanent text color. Automated checks do not replace manual accessibility review.

Desktop and 390-pixel mobile screenshots were captured; desktop full-page and both hero layouts were visually inspected. Main content and direct email links remain usable without JavaScript.

## Lighthouse mobile, preview build

| Measure | Result |
| --- | --- |
| Performance | 100 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 66 (preview intentionally blocks indexing) |
| First Contentful Paint | 0.9 s |
| Largest Contentful Paint | 1.4 s |
| Total Blocking Time | 0 ms |
| Cumulative Layout Shift | 0 |

This is a simulated mobile lab run against the local server, not field data or a guarantee of hosted performance. Production speed also depends on hosting, compression, caching, network and device. The remaining SEO blocker is removed when building with the real `SITE_URL`; verify the live domain after deployment.

Images use responsive AVIF with WebP fallback. Fonts are locally served subsets. No third-party resource requests were observed before form submission. Form submission deliberately connects to FormSubmit over HTTPS.

Live setup on 25 December: one clearly labelled technical enquiry triggered FormSubmit's activation email. The owner confirmed activation, then a second labelled test from `http://localhost:4173/` returned HTTP 200 with `success: "true"`. The owner confirmed that the test email arrived in Gmail. Reconfirm delivery when changing the recipient or deploying to the final domain. No calendar booking integration is configured.
