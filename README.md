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
- `docs/ARCHITECTURE.md` — current website architecture and integration notes.
- `docs/product/RIVER-WAYS-AI-MARKETING-CONSULTANT-PLATFORM.md` — approved product direction, architecture, trust model and phased MVP roadmap.
- `docs/DESIGN-REFERENCE-IMPLEMENTATION.md` — design reference decisions and their implementation.

## Before production launch

1. Confirm the canonical production domain and update metadata, sitemap and robots directives if needed.
2. Confirm the public contact email. The current enquiry form uses a `mailto:` draft as a no-backend fallback; it does not transmit data directly.
3. Add a privacy notice and consent-aware analytics only after selecting relevant providers.
4. Replace the mailto flow with a secured server-side form endpoint if direct submission, spam protection, storage or CRM integration is required.
5. Test CSP and security headers on the actual hosting provider.
6. Review all claims, service descriptions, imagery and brand details with River Ways.
7. Run CI and accessibility/performance checks on the deployment preview.

## Product direction

River Ways is evolving from a marketing agency website into an AI consulting platform for digital marketing. The platform roadmap, product modules, specialist AI workflows, trust requirements and phased MVP are documented in `docs/product/RIVER-WAYS-AI-MARKETING-CONSULTANT-PLATFORM.md`.

The current website is the public brand and acquisition experience. Its Demand Intelligence section explains the intended workflow; real-time social listening, lead qualification, notifications, connected analytics and CRM follow-up are not yet live integrations. Platform capabilities must be implemented and verified before being marketed as available.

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
