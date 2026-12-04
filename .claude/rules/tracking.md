---
paths:
  - "src/lib/utm.ts"
  - "src/lib/analytics.ts"
  - "src/routes/__root.tsx"
  - "src/routes/index.tsx"
---

# Tracking: UTMs and GA4

The page exists to send visitors to the marketplace, and its north star counts the links they open, so attribution is
the part that must not break silently.

- Every link to `wellspot.com.br` goes through `addTrackingParameters(href, search)` (`lib/utm.ts`). With UTMs on the
  visit, they replace the destination's own (no mixed campaigns); without them, the default
  `wellspot_mkt / referral / link_hub` fills only the keys the destination lacks. Third-party links (WhatsApp,
  Instagram) pass through unchanged. Only the known `utm_*` keys travel; keys are matched in any case and values
  trimmed.
- GA4 (`lib/analytics.ts`): `initAnalytics` loads `gtag.js` once (idempotent under StrictMode) with
  `send_page_view: false`, and `__root.tsx` sends a `page_view` on load and on each client navigation through
  `trackPageView`, which skips a repeat of the same path. The ID is `VITE_GA_MEASUREMENT_ID`, falling back to
  `DEFAULT_GA_MEASUREMENT_ID`. Nothing loads in dev, which includes Lovable's preview: keep it that way so test traffic
  stays out of production GA4.
- gtag.js needs the original `arguments` object pushed to `dataLayer`, not a rest array: keep the
  `prefer-rest-params` exception where it is.
- Send no personal data to GA4 (no names, phone numbers, e-mails, query strings other than the UTMs). Consent (LGPD)
  is not in place yet: a new event or a new tracker waits for it.
- A change here comes with tests in `src/test` (`utm.test.ts`, `analytics.test.ts`) and, when a link changes, in
  `index-links.test.tsx`, which checks the rendered `href`s with and without UTMs.
