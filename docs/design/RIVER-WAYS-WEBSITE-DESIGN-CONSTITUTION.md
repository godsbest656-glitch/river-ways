# River Ways Website Design Constitution

**Document ID:** RW-WEB-DS-001  
**Version:** 1.1  
**Scope:** River Ways public website and future AI marketing consultant platform interfaces. Avenize is a separate product and brand.

## Brand and proposition
The website expresses **SHAPED CURRENT**: a cinematic, creative, dimensional and interactive experience grounded in the River Ways river/current metaphor. The lead proposition is **We engineer demand.** The identity uses a sea-sky blue palette, editorial typography, connected pathways and controlled ambient light. Do not import Avenize's forest, parchment, emerald or gold palette.

## Foundations
- Use an eight-point spacing rhythm: 8, 16, 24, 32, 40, 48, 64, 80, 96 and 128px. Four-pixel optical corrections are permitted.
- Keep global design tokens in the shared stylesheet under the `--rw-*` namespace.
- Raleway is the display face; Manrope is the body face.
- Use responsive type with `clamp()`, controlled line lengths and consistent line-height/weight.
- Core identity tokens: deep ocean `#06243A`, blue `#168BB7`, sky `#A9E8F7`, ice `#E8F7FB`, paper `#F5FBFD`.

## Composition
- The homepage hero is full-bleed and viewport-scale, while keeping the value proposition, primary action and supporting copy immediately legible.
- The current visual is a signature composition, not decorative filler. Its pathways should reinforce direction, connection and momentum.
- Ambient lighting adds depth behind content and never reduces contrast.
- Glass is selective: navigation, floating interface elements and focused panels. Provide solid fallbacks where backdrop filtering is unavailable.
- Whitespace, typography and section rhythm establish hierarchy before effects.

## Interaction
- Every control must have a meaningful action and clear default, hover, focus, active, disabled, loading, success and error states as applicable.
- Pointer movement is progressive enhancement. Touch and keyboard users must receive the same information and functionality.
- Respect `prefers-reduced-motion`; avoid essential content that only appears through animation.

## Accessibility and responsive quality
- Target WCAG 2.2 AA.
- Use semantic landmarks, labelled controls, keyboard access, visible focus, readable contrast, responsive text and accessible form feedback.
- Test narrow mobile, tablet, laptop and wide desktop layouts; prevent horizontal overflow.
- Manual screen-reader and 400% zoom checks remain explicit release gates until evidence is recorded.

## Product interface extension
- Carry the SHAPED CURRENT identity into the authenticated consultant workspace without making the product UI a marketing landing page.
- Prioritise information hierarchy, evidence provenance, readable reports, clear status, accessible data tables and task-oriented navigation.
- Use the eight-point rhythm and shared typography/palette tokens; reserve ambient effects and glass for restrained emphasis.
- Product controls must communicate permissions, data freshness, AI-generated status, confidence, approval requirements and action outcomes.
- Never represent planned integrations or unimplemented AI capabilities as live product features.

## Performance and release
- Prefer CSS/SVG and existing React capabilities over unnecessary runtime dependencies.
- Lazy-load non-critical visual code where practical and avoid layout shifts.
- Measure build, browser, accessibility and performance results; never infer success from code alone.
- A passing build is not preview or production validation. No merge, deployment, DNS, paid infrastructure or production change is authorised by this document.
