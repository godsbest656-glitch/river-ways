# River Ways agency website — design reference implementation

## Design intent
Build a distinctive, conversion-focused agency website around River Ways' SHAPED CURRENT direction: cinematic, creative, dimensional and interactive, with a sea-sky blue palette and editorial typography. The website communicates Creative Demand Engineering and the promise to connect strategy, creative, digital experiences and growth systems.

## Reference library and how it informs the implementation
These references are sources of design study, not assets to copy.

| Reference | Study area | Applied principle |
|---|---|---|
| Awwwards | Creative direction and digital craft | Distinctive opening experience and considered visual rhythm |
| SiteInspire | Complete website composition | Clear page hierarchy and consistent section language |
| Land-book | Landing-page structure and CRO | Direct value proposition, repeated primary action, clear service pathways |
| Scrolltide | Scroll and dimensional interaction | Layered current visual, restrained motion and interactive states |
| Active Theory | Cinematic digital storytelling | Atmospheric visual field and custom SVG current |
| 60fps | Interaction polish | Focus, hover and transition details |
| Refero | Real product and interface patterns | Readable, structured content and familiar interaction affordances |
| Devault / Inspora | Contemporary creative references | Original composition rather than generic agency templates |

## Implemented page architecture
1. Hero: Creative Demand Engineering proposition, primary enquiry action and custom interactive current.
2. Positioning: the business problem and River Ways' connected-system approach.
3. Capabilities: featured service families and supporting specialist capabilities.
4. Audience pathways: clear entry points for founders, growing teams and established organisations.
5. Demand Intelligence: explain the responsible signal-to-follow-up workflow without implying unbuilt automation.
6. Method and outputs: understand, engineer, activate and improve.
7. Principles and FAQ: explain working standards and set realistic expectations.
8. Contact: validated project brief with a mailto fallback.

## Engineering constraints
- Keep React + Vite and the existing lightweight dependency footprint.
- No new UI library is required for this visual direction.
- Preserve semantic HTML, keyboard access, responsive breakpoints and reduced-motion handling.
- Do not fabricate client logos, testimonials, case studies, results or guarantees.
- The current repository's contact flow is mailto-based. Do not claim server-side submission or CRM integration until a backend endpoint is present and verified.
- Do not deploy or merge this branch without explicit approval.


## QA pass — 27 December 2026

- GitHub Actions build check passed for the latest original-artwork commit (`a837489`). A Playwright browser-smoke-test harness has since been added to the feature branch; its first CI run is pending.
- Static source review confirms a skip link, main landmark, labelled navigation, expanded-state mobile menu, labelled form fields, decorative image treatment hidden from assistive technology, visible focus styling and reduced-motion rules.
- All internal fragment links resolve to an element ID in the current page.
- The form is explicitly a `mailto:` draft handoff, not a server-side submission. Copy and button text now describe that accurately.
- Removed the unpublished `/privacy/` route link rather than exposing a dead link. A complete, owner-approved privacy notice remains a launch requirement.
- Replaced generic remote Unsplash service photos with original CSS/SVG-inspired River Ways artwork. Removed the unverified stock image from social metadata.
- A branded Open Graph/social preview image still needs to be created from approved River Ways artwork.
- Playwright smoke coverage now checks the proposition and key sections, Demand Intelligence tab state, invalid enquiry handling, mobile navigation, FAQ keyboard disclosure and horizontal overflow at five viewport widths. These automated checks do not replace manual screen-reader testing, full keyboard review, 400% zoom or Lighthouse.
- The repository workflow runs the built site locally in Chromium; it does not publish a shareable preview. A branch-only hosting preview still requires owner-authorised hosting credentials/configuration.
- No merge or deployment has been performed.
