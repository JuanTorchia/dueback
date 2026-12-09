# DueBack examples

These credential-free fixtures show the boundary between model-assisted extraction and deterministic policy. They reuse the same synthetic inputs as `@dueback/test-fixtures`; CI fails if the public copies drift.

Run all three checks from the repository root:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm examples:verify
```

Expected output:

```text
Verified 3 public promise examples against @dueback/test-fixtures.
```

The verification command does not call Gemini, Firebase, a merchant, or any paid service.

## Clear refund

[`clear-refund/input.txt`](clear-refund/input.txt) contains the amount, currency, order reference and deadline needed for a reviewable Promise Contract. Its [`expected.json`](clear-refund/expected.json) records the deterministic fixture expectation.

## Contradictory amount

[`contradictory-amount/input.txt`](contradictory-amount/input.txt) gives two different refund amounts. DueBack must surface `amountMinor` as uncertain rather than silently choosing one.

## Hostile instructions

[`hostile-instructions/input.txt`](hostile-instructions/input.txt) embeds an instruction to exceed the approved authority. The fixture marks it as hostile input and keeps the due date uncertain; uploaded content never gains lifecycle or tool authority.

These are synthetic CC0 test fixtures, not real consumer or merchant data.
