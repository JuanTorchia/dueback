# DueBack — Proof, not promises

DueBack is a durable consumer agent for commercial promises. A person shares a message, PDF, or
screenshot describing what a company promised. Gemini 3.5 Flash extracts a cited Promise Contract;
the person approves narrow authority once; DueBack follows through asynchronously and refuses to
call the case done until deterministic evidence satisfies that contract.

Built from scratch for All Things Agentic Hackathon 2026 in the **Taskmaster** category by one
individual participant in Argentina. The project also targets the Individual/Hobbyist prize.

[![CI](https://github.com/JuanTorchia/dueback/actions/workflows/ci.yml/badge.svg)](https://github.com/JuanTorchia/dueback/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-22--24-339933?logo=node.js&logoColor=white)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-0f766e)](https://bulbasour-503317.web.app)

[![DueBack approval and verified-completion journey](docs/submission/evidence/2026-08-22/v12-final/dueback-demo-v12-final-contact-sheet.png)](https://youtu.be/Du5XadyAt1A)

**Try it:** use the [live demo](https://bulbasour-503317.web.app), follow the
[local quickstart](#local-setup), or inspect the [credential-free promise examples](examples/README.md).

## Judge access

- App: <https://bulbasour-503317.web.app>
- Demo video: <https://youtu.be/Du5XadyAt1A>
- Controlled Merchant Sandbox: <https://dueback-merchant-sandbox-5m3karqdwa-uc.a.run.app>
- Public source: <https://github.com/JuanTorchia/dueback>

The sandbox is intentionally public for inspection and visibly labeled. Its action endpoint still
requires a secret. No paid account or real personal/merchant data is required. Firebase starts with
an isolated anonymous owner; optional Google linking preserves that owner and makes cases recoverable.

## What the implemented demo proves

1. Paste or upload PDF/JPEG/PNG/text under content-detected limits. Intake creates an owned job and
   returns immediately; a separate Cloud Task runs Gemini and the saved progress can be reopened.
2. Genkit invokes `gemini-3.5-flash` on Vertex AI to return typed fields with provenance and
   uncertainty. The model has no tools or lifecycle authority.
3. The person reviews what DueBack may do, will never do, will share, and what counts as done.
4. Approval binds owner, case, plan version, canonical hash, and expiry.
5. Cloud Tasks resumes the case after the tab closes. Firestore commits versioned state and its
   next wake intent atomically; an OIDC Cloud Scheduler reconciler repairs failed enqueues.
6. A deterministic Action Broker sends bounded follow-ups with a distinct idempotency key per
   approved logical action; silence or weak evidence schedules the next attempt until budget ends.
7. A separately deployed Merchant Sandbox emits signed callbacks. `REQUEST_ACKNOWLEDGED` is rejected
   as insufficient; matching `MERCHANT_CONFIRMED` evidence closes the case.
8. The timeline, correlation ID, notification ledger, exact claim, and claim limitation remain
   inspectable. Stop, revoke, expire, deletion, and reopen paths preserve user control.

Bill-credit and replacement-with-tracking manifests prove reuse of approval, policy, broker,
verifier, and lifecycle semantics. They are portability fixtures, not production integrations.

| Capability                                          | Runnable evidence                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Extract a cited promise contract                    | [Clear English and Spanish refund samples](examples/README.md#clear-refund)                    |
| Surface contradictions instead of guessing          | [Contradictory amount sample](examples/README.md#contradictory-amount)                         |
| Treat instructions inside uploads as untrusted data | [Prompt-injection sample](examples/README.md#hostile-instructions)                             |
| Refuse weak evidence as proof of completion         | [`pnpm evaluate`](docs/evaluation/results.md) and the 28-case synthetic corpus                 |
| Preserve approval and action boundaries             | [`pnpm test`](packages/domain/test) and the [architecture notes](docs/architecture/dueback.md) |

## Google technology

- Gemini 3.5 Flash through Vertex AI (`global`).
- Genkit 1.41 with `@genkit-ai/google-genai` and `vertexAI()`.
- Cloud Run for the web/runtime and controlled merchant service.
- Firestore for plans, runs, action/evidence ledgers, notifications, interventions, replay defense,
  security budgets, and deletion tombstones.
- Cloud Tasks for scheduled/retried OIDC case and Gemini-analysis worker delivery.
- Cloud Storage for private, short-lived intake artifacts with lifecycle cleanup.
- Firebase Authentication for frictionless owner identity.

See [architecture and trust boundaries](docs/architecture/dueback.md) and the
[decision log](docs/decisions/decision-log.md). The current transitive vulnerability findings and
reachability review are recorded in [the production dependency audit](docs/security/dependency-audit.md).

## Local setup

To try the synthetic fixtures without starting services or setting credentials, follow the
[credential-free demo walkthrough](docs/evaluation/credential-free-demo.md).

Requirements: Node 22.x, Corepack, pnpm 10.34.5, a Google Cloud project with Application Default
Credentials for live Gemini/Firestore paths. Unit and deterministic evaluation paths do not require
paid credentials.

```bash
corepack enable
corepack prepare pnpm@10.34.5 --activate
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm test
pnpm typecheck
pnpm lint
pnpm build
pnpm evaluate
```

For the live web app, populate the public Firebase web identifiers and use secret injection for
`MERCHANT_CALLBACK_SECRET`; never place real secret values in a committed file. Start services in
separate terminals:

```bash
pnpm --filter @dueback/merchant-sandbox dev
pnpm --filter @dueback/web dev
```

Open <http://localhost:3000/intake>. Package manifests contain the exact scripts available in each
workspace.

## Documentation link checks

Run `pnpm docs:check-links` to check local paths referenced by the README, examples, submission,
and evaluation entry points. CI runs this check without making network requests.

To probe the two explicitly listed public demo and video URLs, run
`pnpm docs:check-links --external`. This optional check only tests the first HTTP response; it
does not follow redirects, verify the video, or contact private or rate-limited endpoints.

## Reproducible Google Cloud deployment

The deployer creates/checks required APIs, Artifact Registry, service accounts and least-privilege
roles, Firestore, a private lifecycle-bound Cloud Storage bucket, Cloud Tasks, Secret Manager,
builds both images, deploys Cloud Run, and wires callback/worker URLs.

```bash
export GOOGLE_CLOUD_PROJECT='your-project-id'
export GOOGLE_CLOUD_LOCATION='us-central1'
export MERCHANT_CALLBACK_SECRET='supply-out-of-band'
export FIREBASE_WEB_API_KEY='public-web-config-value'
export FIREBASE_AUTH_DOMAIN='your-project.firebaseapp.com'
export FIREBASE_APP_ID='public-web-config-value'
bash infra/cloud-run/deploy.sh
```

Firebase/Identity Platform anonymous sign-in must be enabled for the project. Firestore rules and
indexes live under `infra/firestore/`; the queue contract is `infra/cloud-tasks/queue.yaml`.

Run the mobile deployed journey after deployment:

```bash
DUEBACK_DEPLOYED_URL='https://your-web-service.run.app' pnpm test:deployed
```

The reset script refuses broad deletion and requires exact project, case, owner, and a scoped
confirmation hash; see `scripts/demo/reset.ts` before use.

## Verification and measured evidence

- `pnpm test`: package tests plus contract, integration, adversarial, and E2E runtime tests.
- `pnpm evaluate`: versioned 28-case corpus with per-case output in
  [`docs/evaluation/results.json`](docs/evaluation/results.json).
- `pnpm evaluate:live-model`: opt-in four-case Gemini extraction run with observed latency, token
  usage, provenance, uncertainty and complete per-case failures in
  [`docs/evaluation/live-model-results.json`](docs/evaluation/live-model-results.json). It is small
  synthetic model evidence, not a human study or a general accuracy claim.
- `pnpm research:report`: validates exactly eight consented P01–P08 rows before generating study
  denominators and threshold results; it refuses the empty template.
- [Evaluation interpretation](docs/evaluation/results.md) distinguishes deterministic executions
  from fixture-contract checks and explicitly reports zero model calls in that run.
- [Four-minute demo script](docs/submission/demo-script.md).
- [Consent-safe user-study protocol](docs/research/user-study-protocol.md).

## Safety, privacy, and limits

- 10 MB/file, 20 PDF pages, 20 megapixels/image, 50,000 text characters, three artifacts/case.
- 10 new cases/identity/day, four model calls/normal case, five task attempts, three logical external
  actions, and three notifications.
- Raw uploaded bytes are stored only in a private Cloud Storage bucket while durable analysis runs,
  deleted after a successful review, and covered by a defensive one-day lifecycle rule. They are
  never public; application access remains owner-scoped.
- Requested deletion makes the readable case unavailable and retains only a privacy-safe tombstone
  for bounded audit. No forensic-erasure or backup-deletion claim is made.
- Firestore `deleteAt` TTL policies cover analysis jobs/dedupe, drafts, case runs, evidence, events,
  notifications, interventions, security budgets, model usage, and deletion tombstones. TTL is
  eventual deletion by Firestore, not an immediate or forensic-erasure guarantee.
- Each model call is reserved before execution. Firestore records call count, observed provider
  token usage, latency, status, and an estimated standard-global USD cost when token counts exist.
  The price basis and observation date are stored with the estimate.
- External source text, model output, tool output, and callbacks remain untrusted data.

## Honest limitations

- Merchant Sandbox crosses a real HTTP boundary but is not a real company or refund integration.
- Merchant confirmation is not bank settlement. Replacement tracking is not delivery. A promised
  bill credit is not proof of the final bill total.
- Bidirectional company email and user-notification email have separate idempotent,
  Resend-compatible adapters. The public deployment enables them only as a controlled pilot with a
  verified sender, owned recipient allowlist, case reply domain and signed inbound webhook. A real
  controlled send and weak-reply rejection have been observed; this is not arbitrary-company email.
  The Merchant Sandbox remains the reproducible accelerated fallback.
- Gmail, WhatsApp, banks, general web browsing, and arbitrary merchant APIs are not built. Gmail is
  intentionally reported as unavailable because its OAuth/token/watch gate has not passed. A
  signed HTTPS partner fixture is only a portability proof, not a production partner.
- The complete product flow is available in English, Spanish, and Portuguese; the judging demo uses
  English while processing a Spanish promise without changing its financial meaning.
- The eight-person usability study has a published protocol but results must not be claimed until the
  sessions are actually completed.

## Provenance

The application was initialized on 2026-08-15 during the competition period. No pre-existing app
code was incorporated. Synthetic fixtures were authored for this entry and labeled CC0. Dependency
and asset origins are recorded in [the provenance register](docs/compliance/dependencies.md).
