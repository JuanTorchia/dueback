# Dependency and Provenance Register

The contestant project was initialized on 2026-08-15 during the hackathon period.

| Component                 | Origin       | Use                                    | License / status      |
| ------------------------- | ------------ | -------------------------------------- | --------------------- |
| GitHub Spec Kit 0.16.4    | GitHub       | Specification workflow and templates   | MIT; tooling only     |
| Next.js / React           | npm          | Product UI and HTTP service            | MIT                   |
| Genkit / Vertex AI plugin | npm / Google | Agent framework and Gemini integration | Apache-2.0            |
| Firebase SDKs             | npm / Google | Authentication and Firestore access    | Apache-2.0            |
| Zod                       | npm          | Boundary schemas                       | MIT                   |
| Vitest                    | npm          | Automated tests                        | MIT                   |
| Playwright                | npm          | Deployed mobile browser verification   | Apache-2.0            |
| tsx                       | npm          | Reproducible TypeScript task runners   | MIT                   |
| markdown-it               | npm          | Markdown parsing for docs link checks  | MIT; tooling only     |
| Synthetic corpus/fixtures | This entry   | Evaluation and controlled demo data    | CC0-1.0               |
| UI styling and copy       | This entry   | DueBack product interface              | Created 2026-08-15/16 |

No pre-existing application code or third-party visual asset has been incorporated. Codex/ChatGPT,
Claude, and Gemini were used as development assistants; the submitted runtime uses the Google
technologies documented in the README. Generated suggestions were reviewed, tested, and committed
inside the competition period.
