# Contributing

Thanks for helping improve DueBack. This repository is a safety-oriented public demo, so small changes with explicit evidence are easier to review than broad product proposals.

## Development setup

```bash
corepack enable
corepack prepare pnpm@10.34.5 --activate
pnpm install --frozen-lockfile
pnpm examples:verify
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Credential-free tests and examples must remain the default. Never commit Firebase credentials, merchant callback secrets, consumer documents, or real merchant data.

## Pull requests

- Open an issue before changing lifecycle, approval, evidence, deletion, or provider boundaries.
- Add or update a synthetic fixture for behavior changes.
- State the exact commands run and their results.
- Keep documentation claims narrower than the evidence.
- Do not add a new external integration without an explicit design decision and threat-model update.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
