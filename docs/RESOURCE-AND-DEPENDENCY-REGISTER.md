# River Ways — Resource and Dependency Register

**Status:** Consolidated candidate inventory; no installation implied  
**Date:** 23 December 2026  
**Scope:** River Ways only. Avenize / `fabric` is a separate client system.

## 1. Selection policy

The user has shared a broad ecosystem of open-source repositories, design references, agent frameworks, creative tools, acquisition tools and infrastructure. This register preserves that research so it can be applied deliberately.

**Collected does not mean installed. Installed does not mean integrated. Integrated does not mean operational. Operational does not mean verified.**

Before adopting any resource, record:
- capability and user outcome served;
- exact upstream repository/product and version/commit;
- licence and commercial-use obligations;
- maintenance/release activity and security posture;
- dependencies and runtime requirements;
- data accessed and permissions required;
- hosting, compute, API and storage costs;
- integration owner and fallback;
- implementation status and acceptance evidence.

Hard constraint: do not introduce a new paid subscription, metered API, paid asset/template or billable service without explicit owner approval. Free tiers have limits and must not silently spill into paid usage.

## 2. Existing project foundation to verify first

| Resource | Intended role | Adoption posture |
|---|---|---|
| React 18 + Vite 6 | Existing public application foundation | Preserve unless an ADR proves a necessary change |
| Cloudflare Pages / Workers | Existing hosting and API context | Verify current project, route, bindings and quotas before use |
| Cloudflare D1 | Existing lead/data persistence context | Verify migrations and live binding before extending |
| Resend | Existing enquiry notification candidate | Verify account, sender, limits and configuration; no secret exposure |
| Existing agent policy primitives | Task contracts, scoped policy, approvals and redacted traces in an existing feature branch | Audit and test before extending |
| Playwright + axe | Browser and accessibility verification | Reuse where already present |
| Lighthouse CI | Performance verification | Reuse where configured |

## 3. AI engineering and agent ecosystem

### Core references and frameworks supplied
- Anthropic Claude Code.
- `anthropics/skills`.
- Official Claude Code plugins and marketplace.
- Claude Code Action.
- Claude Cookbooks.
- `obra/superpowers`.
- SuperClaude.
- `github/spec-kit`.
- `davila7/claude-code-templates`.
- `hesreallyhim/awesome-claude-code`.
- `wshobson/agents`.
- `VoltAgent/awesome-subagents`.
- Ruflo.
- AI Engineering from Scratch (`rohitg00/ai-engineering-from-scratch`).
- SkillTree OS.
- FreeLLMAPI.
- PentAGI.
- Agency Agents / agency-agents.
- Claude Code templates, skills, subagents and workflow examples.

### Candidate use
- Task decomposition, specialist roles, scoped tools, policy enforcement, traces, evaluations and reusable skills.
- Learn patterns and copy only small, auditable mechanisms where useful.
- Do not import a framework wholesale or grant agents unrestricted shell, secrets or production authority.

### Existing project work to inspect
- `feat/river-ways-ai-engineering-foundation`: documented task contract, policy firewall, exact-request approval receipts and redacted JSONL trace primitives with tests.
- `build/agent-resource-foundation`: agent/resource-oriented branch and operational docs.
- Other agent/creative branches must be reconciled before selecting a merge base.

## 4. Lead generation, research and CRM ecosystem

| Resource | Intended capability | Guardrail |
|---|---|---|
| LeadHunt | Ideal-customer lead discovery | Verify source, licence, data quality and lawful use |
| Google Maps Scraper (`gosom/google-maps-scraper`) | Public business discovery | Respect source terms, rate limits and privacy obligations |
| LeadForge | Lead research/enrichment candidate | Verify exact project, maintenance and output provenance |
| OpenProspector | Prospecting workflow candidate | Verify upstream identity, licence and data handling |
| Firecrawl | Website research and extraction | Respect robots/terms, rate limits and source provenance |
| OpenOutreach | Outreach workflow candidate | Draft-first; suppression and human approval before sending |
| Harvey / Sellbird | Sales/lead workflow references supplied by user | Verify exact repository/product and capabilities before adoption |
| Email verification tools | Validate business contact quality | Do not infer consent; retain source and verification time |
| Twenty CRM | Open-source CRM candidate | Compare with the minimum CRM needed; avoid duplicate systems |
| Listmonk | Self-hosted mailing-list/newsletter candidate | Use only with lawful lists, consent/opt-out and secure operations |
| Chatwoot | Customer conversation/support candidate | Defer until support volume justifies it |
| Meilisearch | Search across records and assets | Prototype only if database search is insufficient |
| n8n | Internal workflow automation | Review licence and self-hosting/security; avoid duplicate orchestration |
| Temporal | Durable workflow orchestration | Prototype only if simpler persisted jobs are inadequate |
| NATS JetStream | Event transport | Later-stage option; avoid premature distributed infrastructure |

## 5. Creative production and media ecosystem

### Video, motion and rendering
- Remotion.
- HyperFrames.
- Motion Canvas.
- Blender.
- Lottie.
- Konva.
- Lume.
- Manim.
- gifenc.
- Two.js.
- CreateJS Tween.
- Hunyuan.
- LTX.
- Wan.
- ComfyUI.
- Lemo.
- EffectCraft.
- Cap.
- VoiceStudio.
- OpenWhispr.
- Open Higgsfield.

### Creative operating principle
Prefer local/open-source production, reusable templates, deterministic rendering and batch jobs. Record source files, licences, model/tool versions, local compute requirements, output hashes and QA. Do not assume a model or GPU workload is free merely because the software is open source. Do not start generation until scope, rights, budget and approval are established.

## 6. Design, UI and interaction references

### User-supplied visual and interaction resources
- scrolltide.co — prompt and coded 3D/scroll component inspiration.
- scrollshaders.com — shader references.
- footer.design.
- cta.gallery.
- styles.refero.design.
- vantaui.com/explore.
- supply.madebyoversight.com.
- MadeByOversight components and sections.
- getshipframe.com.
- 60fps.design.
- godly.website.
- devault.design.
- inspora.design.
- MotionSites and MotionSites Studio.
- Fontshare.
- HorizonX.
- Grainient.
- Arc UI.
- Uberdesigner.
- Bencho.
- Vanta Supply.
- React Bits.
- Codrops.
- navbar.gallery.
- 404s.design.
- unsection.com.
- bentogrids.com.
- transitions.dev.
- hoverstat.es.
- Motion / motion.dev.
- GSAP / ScrollTrigger.
- Rive.
- Three.js / React Three Fiber.
- Active Theory.
- Locomotive.
- Resn.
- Lusion.
- Instrument.
- Work & Co.
- Uncommon Studio.
- BUCK.
- Bruno Simon.
- Huge.
- Noomo.
- Refero, Mobbin, Supahero, Land-book, Awwwards, FWA, CSS Winner, One Page Love, are.na and GetLayers.

### Design and implementation references
- Anthropic frontend-design skill.
- Canvas/design references supplied earlier.
- UI UX Pro Max.
- Superdesign Prompts.
- Claude Code Frontend Design Toolkit.
- GSAP documentation/examples and React Bits where licence and provenance permit.

### Design guardrails
These are research/reference sources, not permission to copy proprietary code, layouts or assets. The public River Ways website has an approved SHAPED CURRENT / Editorial Intelligence direction and “We engineer demand.” positioning. Preserve it; do not reopen settled design choices unless asked. Use cinematic, creative, dimensional and purposeful interaction without generic AI/SaaS styling, fake dashboards or unsupported proof. Verify image, font, video and code licences before shipping.

## 7. General open-source and operations ecosystem

- OpenProject — project/work management reference.
- AppFlowy — workspace/knowledge management reference.
- Cal.diy — scheduling reference.
- Build Your Own X — engineering learning reference, not a production dependency.
- OpenSEO — SEO tooling candidate.
- PentAGI — security/agent research candidate.
- Cloudflare security tooling — platform hardening references.
- SkillTree OS — skills and training reference.
- FreeLLMAPI — model access discovery reference; verify terms and costs.
- Rust / Shotcraft / Checkmate — media/tooling references previously supplied; verify exact repositories and fit before adoption.

## 8. Resource selection decision

Use the following decision sequence for each capability:
1. Is this required by a validated user journey?
2. Does the current River Ways codebase already provide it?
3. Can the existing stack provide it safely?
4. Is a small native implementation simpler and more accountable?
5. Does a candidate resource materially reduce time or risk?
6. Is the licence compatible with commercial use?
7. Can it operate within the zero-additional-cost constraint?
8. Can its permissions, data access and failure modes be controlled?
9. Is there a maintained, secure and exportable path?
10. What test proves the integration works?

Possible decisions: `reuse_existing`, `implement_native`, `adopt_open_source`, `manual_import_export`, `defer`, `reject`.

## 9. Initial priority assessment

| Priority | Capability | Likely approach | Decision gate |
|---|---|---|---|
| P0 | Identity, tenant isolation, audit and approvals | Existing application/backend foundations; small explicit contracts | Security and cross-tenant tests |
| P0 | Persisted workflow state and evidence | Native data model and API first | State and recovery tests |
| P1 | CRM and opportunity pipeline | Evaluate existing lead foundation before adopting Twenty | Data model and duplicate-system review |
| P1 | Project/task delivery | Native minimal model first; evaluate OpenProject only if needed | User journey and permissions |
| P1 | Research and lead provenance | Firecrawl plus approved/manual sources | Source, terms and dedupe checks |
| P2 | Creative asset production | Remotion/Blender/ComfyUI/Motion Canvas selectively | Hardware, licence, QA and budget |
| P2 | Social scheduling | Evaluate Postiz as a candidate | Official API access, account scopes, free limits and publish receipts |
| P2 | AI orchestration | Existing policy primitives first; evaluate Temporal/n8n only against concrete gaps | Durable job and policy tests |
| P3 | Search and support systems | Meilisearch/Chatwoot only when justified | Scale and operating-cost evidence |

## 10. Inventory maintenance

This is a preserved consolidated inventory, not a claim that every resource has been exhaustively researched or installed. When the user supplies another resource, add it with its original name and intended role, then assess it using the selection policy above.

For implementation, update the register with exact version/commit, licence, maintenance evidence, deployment state, owner, cost/limits and test evidence. Never mark a resource as integrated merely because its repository URL appears here.
