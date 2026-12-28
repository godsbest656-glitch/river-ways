# River Ways website

A responsive, conversion-focused agency website built with React and Vite. It introduces River Ways' Creative Demand Engineering approach, services, Demand Intelligence workflow, operating method, FAQs and consultation brief.

## Run locally

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Project structure

- `src/App.jsx` — page sections and interactive components.
- `src/styles.css` — responsive design system, animation and reduced-motion handling.
- `index.html` — metadata, social sharing tags and Organization JSON-LD.
- `public/robots.txt` and `public/sitemap.xml` — initial crawler files.
- `netlify.toml` — SPA fallback and baseline response security headers.
- `docs/ARCHITECTURE.md` — architecture and future integration plan.
- `docs/DESIGN-REFERENCE-IMPLEMENTATION.md` — design reference decisions and their implementation.

## Before production launch

1. Confirm the canonical production domain and update metadata, sitemap and robots directives if needed.
2. Confirm the public contact email. The current enquiry form uses a `mailto:` draft as a no-backend fallback; it does not transmit data directly.
3. Add a privacy notice and consent-aware analytics only after selecting relevant providers.
4. Replace the mailto flow with a secured server-side form endpoint if direct submission, spam protection, storage or CRM integration is required.
5. Test CSP and security headers on the actual hosting provider.
6. Review all claims, service descriptions, imagery and brand details with River Ways.
7. Run CI and accessibility/performance checks on the deployment preview.

## Current scope

The Demand Intelligence section explains the workflow and user experience. Real-time global social listening, lead qualification, notifications and CRM follow-up require selected data sources, a backend, credentials and compliance review; these integrations are not represented as already connected.

## Design system and browser QA

The River Ways-specific design and interaction rules are documented in
`docs/design/RIVER-WAYS-WEBSITE-DESIGN-CONSTITUTION.md`. Shared palette,
spacing, typography, glass and ambient-light tokens are maintained in
`src/styles.css` using the `--rw-*` namespace.

Run the browser checks after installing the test runner and Chromium:

```bash
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test
```

The Playwright suite covers the main proposition and navigation, Demand
Intelligence controls, enquiry validation, mobile navigation and focus
restoration, FAQ keyboard operation, responsive overflow from 320px to
1440px, Raleway usage and reduced-motion behaviour.
