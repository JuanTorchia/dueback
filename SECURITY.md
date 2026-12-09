# Security policy

DueBack processes untrusted documents and models bounded authority, external actions, evidence, and deletion. Security reports should not expose a working bypass publicly.

## Private reporting

Use GitHub's private vulnerability reporting:

https://github.com/JuanTorchia/dueback/security/advisories/new

Include the affected commit, a minimal reproduction, expected and observed boundaries, impact, and whether the public demo is affected. Do not include real consumer data or production credentials. You should receive an acknowledgement within seven days.

## Supported version

Only the current `main` branch and public deployment are maintained. The merchant sandbox and synthetic fixtures are demonstrations, not production merchant integrations.

## Secrets and data

Never report secrets in an issue, discussion, test fixture, screenshot, or log. Use synthetic data and redact Firebase project identifiers when they are not already public configuration.
