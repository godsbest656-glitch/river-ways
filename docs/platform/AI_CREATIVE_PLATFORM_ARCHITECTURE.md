# River Ways AI Creative & Digital Production Platform

**Status:** implementation architecture / non-production  
**Product direction:** AI-native creative and digital production workspace  
**Visual foundation:** SHAPED CURRENT — cinematic, dimensional, interactive, editorial, accessible and conversion-aware.

## Product promise

One workspace takes a user from a brief to editable creative work and a measurable business outcome:

**Imagine → direct → create → edit → review → deliver → publish → learn.**

River Ways owns the project experience, brand context, workflow orchestration, asset history, editing surfaces, approval system and distribution controls. Specialist model providers and local renderers are replaceable execution engines, not the product itself.

## Product surfaces

1. **Creative Workspace:** project home, brief, brand profile, shared asset library, activity, versions and approvals.
2. **Image Studio:** generation, inpainting, object removal/replacement, background removal, outpainting, enhancement, compositing and export.
3. **Video Studio:** generation, timeline editing, trimming, splitting, tracks, captions, audio sync, transitions, reframing and export.
4. **Design Studio:** layered canvas, typography, vector/layout editing, templates, social assets, presentations and brand kits.
5. **Motion Studio:** 2D/3D scenes, keyframes, kinetic type, transitions, effects and deterministic rendering.
6. **Audio Studio:** narration, transcription, cleanup, sound design, mixing and synchronization.
7. **Web Studio:** page generation, component editing, responsive preview, accessibility checks, code handoff and controlled release.
8. **Campaign Studio:** strategy, creative variants, channel adaptation, campaign assembly, approval and measurement.
9. **AI Creative Director:** brief interpretation and specialist-agent orchestration across studios.

## Non-negotiable experience requirements

- Generated work becomes an editable project wherever the underlying format permits; do not promise editable layers when a provider returns only a flattened file.
- Keep original inputs, generated outputs, project files, prompts, model/provider versions, workflow versions, seed/parameters, timestamps, rights evidence and approvals traceable.
- Preserve revisions as immutable versions; edits create a new version rather than silently overwriting an approved asset.
- Use one tenant-scoped asset library across studios. Store media bytes in private object storage, never in public website bundles or D1 rows.
- The user can move assets between studios without downloading and re-uploading them.
- Show provider, estimated resource use, queue state, progress, failure reason and retry eligibility before and during expensive work.
- Never imply a job has completed when it is merely queued or accepted by a provider.
- Human review is distinct from technical QA, client approval, delivery approval and publication approval.
- Support keyboard navigation, screen readers, reduced motion, responsive layouts and accessible editing alternatives.
- Preserve project history and provide cancellation/recovery for long-running jobs.

## Platform architecture

### 1. Experience layer

The existing internal Studio is the operational entry point. Evolve it into a project-centric workspace with a persistent left navigation, project/brand context, asset tray, central editor surface and contextual AI assistant. Keep the current agency-only operations and client/tenant permissions separate from any future public creator account surface.

### 2. Domain and orchestration layer

Use explicit domain records: Organization/Tenant, Membership, Project, Brief, BrandProfile, Asset, AssetVersion, CreativeTask, ProviderRun, Approval, Export, Delivery and AuditEvent.

A CreativeTask is provider-neutral. It identifies tenant, project, studio, operation, inputs, idempotency key, actor, requested time and state. Provider-specific parameters belong in a validated adapter input object. The shared contract is implemented in creative-production/bin/studio-task-contract.mjs.

### 3. Execution layer

- **Local-first image/video inference:** ComfyUI adapter initially; model-specific workflows are explicit and versioned.
- **Deterministic composition/rendering:** HyperFrames as the first template-led motion path; Remotion remains separately license-gated.
- **Media processing:** FFmpeg/ffprobe for transcoding, thumbnails, metadata and technical validation.
- **Web production:** isolated build/test workers; never execute untrusted user code in the public Pages request runtime.
- **External model APIs:** disabled by default. Add only behind provider adapters with explicit cost, privacy, retention, territory and commercial-license review.

### 4. Storage and security

- D1 stores metadata, queue state, approvals and audit events.
- Private R2 stores source assets, project files, generated outputs and exports.
- Local production workers execute GPU inference and rendering; do not run these workloads inside public Cloudflare Pages functions.
- ComfyUI and render daemons remain loopback/private-network only.
- Enforce tenant authorization on every server read/write, not just in the UI.
- Keep secrets out of Git, prompts, browser storage and logs.
- Record source hashes and output hashes. Use signed, short-lived access to private assets.
- Define retention, deletion, backup and data-residency policies before client onboarding.

## Provider adapter contract

Every adapter implements the same lifecycle:

1. **validate(input, context):** schema, file, rights and capability checks; no side effects.
2. **estimate(input, context):** resource/cost estimate where supportable; never invent estimates.
3. **submit(input, context):** idempotent submission returning a provider run ID.
4. **poll(runId, context):** normalized queued/running/succeeded/failed/cancelled state and progress.
5. **cancel(runId, context):** best-effort cancellation with explicit unsupported result.
6. **collect(runId, context):** copy outputs into private tenant storage and return a provenance manifest.
7. **health(context):** report availability and capability without generating content.

Normalized states: queued, claimed, running, needs_review, completed, failed, cancelled. A provider's completed state means execution finished, not that the output is approved or publishable.

## Shared asset model

Each asset version records:

- asset_id, version_id, tenant_id, project_id, created_by
- media kind, MIME type, byte size, dimensions/duration and checksum
- private object key and original source references
- provider/model/checkpoint/workflow/renderer versions where applicable
- prompt/seed/parameters where lawful and useful
- licence and rights evidence references
- technical QA result and reviewer state
- parent/source asset version and transformation history
- created timestamp, retention class and deletion state

Never mutate an approved version in place. A revision creates a child version with a new checksum and independent approvals.

## First implementation slice

This branch adds the provider-neutral task contract, capability-aware adapter registry and tests before connecting additional execution types. Adapters remain disabled until their local runtime, licensing, hardware and security gates are verified. The slice deliberately does not enable model inference, add a provider dependency, create a public upload endpoint, spend money, publish assets or alter Cloudflare environments.

Next slices:

1. Add persistence mapping from the current Studio D1 job shape to the versioned task envelope.
2. Add adapter registry and capability discovery for local ComfyUI, HyperFrames and FFmpeg.
3. Add image generation job execution with exact model/workflow allowlists, brief approval, rights checks, idempotency, cancellation and provenance.
4. Add a private visual canvas and non-destructive image edit/version workflow.
5. Add video composition/timeline project files and render queue integration.
6. Add tenant-safe asset browser, annotations, comparison and client reviewer identity.
7. Add web/design/campaign studio adapters only after their editing and validation contracts exist.

## Release gates

- Unit tests for every adapter and failure state.
- Cross-tenant denial tests for projects, assets, versions, approvals and exports.
- Rights/model licence and territory validation before inference.
- No paid provider activation without explicit commercial approval.
- Real local smoke tests recorded separately from mocked tests.
- Media QA and human visual review before delivery.
- Explicit client delivery and separate publication approval for exact asset versions.
- No production deployment, Preview environment activation, external publishing or paid service activation as part of this branch.
