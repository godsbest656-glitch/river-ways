# River Ways Website Design & Engineering Constitution

**Document ID:** RW-WEB-DS-001  
**Version:** 1.0  
**Scope:** River Ways agency marketing website (not Avenize).

## Direction
The site expresses SHAPED CURRENT: a cinematic, creative, dimensional and interactive agency experience. Its commercial proposition is **We engineer demand.** The visual language uses deep ocean, sea and sky blues, current lines, editorial typography and controlled ambient light.

## Foundations
- Eight-point spacing rhythm: 8, 16, 24, 32, 40, 48, 64, 80, 96 and 128px. A 4px optical correction is permitted.
- Central tokens live in the global stylesheet under the `--rw-*` namespace.
- Raleway is the display face; Manrope is the body face. Font loading must not block meaningful content.
- Responsive type uses `clamp()`; headings maintain readable line lengths and hierarchy.
- Colour tokens: ink `#061522`, deep `#09283D`, ocean `#075B83`, current `#159BD0`, sky `#80D9F5`, white `#F3FAFD`.

## Composition
- The home hero is edge-to-edge and designed as the opening statement, not a generic banner.
- Ambient light and current-field graphics support the story; they must not compete with the proposition or CTA.
- Glass is selective: navigation, floating information surfaces and focused overlays. Every glass surface needs a readable fallback.
- Section backgrounds, typography, spacing and contrast establish hierarchy before decoration.

## Interaction
Every interactive element must have visible focus, hover, active, disabled, loading, success and error behaviour as applicable. Motion is progressive enhancement; reduced-motion preferences are respected. Pointer effects must not be required to understand or use content.

## Accessibility and performance
Target WCAG 2.2 AA. Use semantic HTML, keyboard access, clear labels, visible focus, meaningful alt text, responsive layouts and reduced-motion support. Keep visual effects CSS-led, avoid unnecessary dependencies, and measure real performance before making claims.

## Evidence and release
A CSS or React change is only implemented until build, browser, accessibility and responsive checks provide evidence. Preview validation is separate from production validation. No production release, merge or infrastructure change is authorised by this document.
