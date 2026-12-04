# River Ways interaction kit implementation

## Scope

This branch implements original River Ways interactions based on the December 4 interaction brief. It does not copy kit layouts, placeholder brands, images, fonts or bundled source code.

## Phase 1

- **Folio:** project brief form with inline validation, the existing contact API honeypot, one-tap email correction, service chips, timeline and budget controls, character ring, request-bound magnetic submit state, status toasts and a keyboard-accessible command palette.
- **Monsoon:** desktop frosted pill navigation rebuilt with the existing River Ways tokens; existing hero eyebrow, hero entrance and capability strip are retained. No kit film is shipped.
- **Sato:** Work index converted to an accessible project list with service and year columns, cursor-follow preview on fine pointers, keyboard focus preview, reduced-motion fallback and progressive same-origin image transition into each project route.
- Existing project records and the /api/contact endpoint remain the source of truth. Attribution fields and the existing storage/notification path are preserved.

## Phase 2

- **Selene:** the six-gate Digital Growth Roadmap (G0 Decide through G5 Release) uses one IntersectionObserver for discrete active-stage changes and a scroll-drawn SVG path. It does not set React state on every scroll tick.
- **Selene services reel:** seven existing River Ways capabilities are presented in a native horizontal scroll-snap reel with keyboard controls, reduced-motion fallback and IntersectionObserver focus-pull. No autoplay or second scroll engine is added.
- **Vitre:** the nine-layer DEOS stack is implemented as an original CSS layer stack but remains disabled by default. The nine labels are a historical working draft, not canonically approved. Enable only after owner approval with VITE_FEATURE_DEOS_STACK=true.
- **Folio lead operations:** not started. The brief requires enquiry storage to be tested end-to-end first; the internal screen must also sit behind authentication.

## Stack and performance constraints

- The actual repository is React + Vite, not Next.js App Router.
- Current dependencies include React Three Fiber and Three.js. Lenis, Motion/Framer Motion and SplitType are not installed in this checkout, so this implementation does not add a second scroll engine or new animation dependencies.
- No CDN imports, kit fonts, kit placeholder imagery or uncompressed kit video are introduced.
- WebGL and the Hum 3D chapter, Vitre refractive lens and Selene parallax/focus-pull hero remain Phase 3 work.

## Verification

The pull request runs the repository build, browser journeys, axe checks, Lighthouse, enquiry API tests and portfolio contract tests. Do not merge this feature branch to main or deploy production until the PR checks pass and the wider candidate branch has been separately reviewed.
