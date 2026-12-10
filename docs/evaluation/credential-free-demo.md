# Credential-free DueBack walkthrough

Use the checked-in synthetic fixtures to see what DueBack verifies at each step of a refund case.
This walkthrough runs local checks, not the web app or one end-to-end case. It doesn't require an
`.env.local` file, cloud credentials, a browser, or a running service.

## Run the checks

After installing dependencies from the lockfile (see [development setup](../../CONTRIBUTING.md)),
run these from the repository root:

```sh
node --import tsx scripts/verify-public-examples.ts
pnpm exec vitest run tests/contract/intake-plan-api.test.ts tests/integration/durable-follow-through.test.ts tests/contract/domain-invariants.test.ts
pnpm test:domain
```

Expect `Verified 3 public promise examples against @dueback/test-fixtures.` followed by passing
Vitest summaries for the selected files and the domain package.

## Follow the refund

1. **Intake.** Read the [clear refund input](../../examples/clear-refund/input.txt) and its
   [expected contract](../../examples/clear-refund/expected.json). `pnpm examples:verify` checks
   that the example files match their source fixtures. It does not extract a new contract. The
   intake test separately sends a synthetic pasted promise to the controller in process, with
   a stubbed intake service, and expects a case ID without returning the full draft.
2. **Approval.** The same [controller tests](../../tests/contract/intake-plan-api.test.ts) check
   that simulation reports no external action. After a revision, an approval request using the
   superseded version and hash is rejected. The current pair can be approved.
3. **Follow-through.** The [runner tests](../../tests/integration/durable-follow-through.test.ts)
   use in-memory stores and a test adapter. An approved follow-up moves the case to
   `WAITING_EXTERNAL` and schedules a bounded next attempt. A restart test checks that retrying a
   recorded action does not repeat the adapter call.
4. **Weak evidence.** The [cross-package test](../../tests/contract/domain-invariants.test.ts)
   records a successful action but rejects `REQUEST_ACKNOWLEDGED` as completion. An
   acknowledgement can mean a request was received, not that the promised refund happened.
5. **Verified completion.** The [verifier tests](../../packages/domain/test/verifier.test.ts)
   accept matching `MERCHANT_CONFIRMED` evidence. The
   [transition tests](../../packages/domain/test/reducer.test.ts) show that accepted deterministic
   verification permits `DONE`; tool success alone does not.

These fixtures do not call Gemini, send an email, or contact a merchant. Merchant confirmation
does not establish bank settlement. For broader synthetic coverage, see the
[evaluation results](results.md), which distinguish executed checks from recorded fixture
contracts.
