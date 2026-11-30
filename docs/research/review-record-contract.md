# TAMV research contribution review record contract

**Status:** operational draft; validator and regression checks are implemented, but the workflow is not yet a complete access-control or deployment-approval system.

## Record lifecycle

Store one JSON record per contribution under a controlled review-record directory, using the template at [review-record-template.json](./review-record-template.json). Use an ID such as `TAMV-RI-002-CR-001`. Never place credentials, private keys, personal data, confidential vulnerability details, or production configuration in the record.

Allowed states:

- `proposal`: received; no review or implementation approval implied.
- `in_review`: reviewers are collecting evidence.
- `changes_requested`: evidence or controls are insufficient.
- `approved_for_limited_implementation`: G0–G5 are passed or explicitly marked not applicable; a distinct independent reviewer, conflict declaration, traceable evidence, approved commit SHA and rollback plan are required. G6 is a post-implementation gate and must remain pending until the implementation is validated.
- `implemented_pending_validation`: authorized code exists, but post-change validation remains open.
- `validated`: environment-specific successful validation is recorded.
- `paused` / `rejected`: work cannot proceed under the current decision.

## Minimum evidence fields

Each evidence item must include a stable HTTP(S) URI and a plain-language description. Placeholder domains, local files, localhost references and non-HTTP(S) schemes are rejected for implementation approval. Prefer commit permalinks, immutable artifact hashes, test run links and environment-scoped deployment evidence. A link alone does not prove that the underlying result is correct; reviewers must inspect it.

## Safety properties implemented by the validator

- Unknown states and malformed gate records are rejected.
- Pre-implementation approval fails closed unless G0–G5 are passed or explicitly marked not applicable; G6 is reserved for post-implementation validation.
- The proposer cannot satisfy the independent-review requirement.
- Approval requires a full 40-character commit SHA, conflict declaration, evidence and rollback plan.
- `validated` requires G6=passed, an explicit successful result, a recognized environment and a valid ISO 8601 timestamp.

## Limits and rollout requirements

The validator checks record structure and required evidence references; it cannot establish that a reviewer is qualified, a link is truthful, tests are safe, a SHA corresponds to the claimed artifact, or the deployment is healthy. A repository file can be edited by actors with write permissions and is not an immutable audit database.

Before treating this as a production enforcement guarantee, TAMV must configure branch protection / rulesets to require the relevant checks and independent code-owner approval, restrict who can change the workflow and review records, and connect the approved record to the exact PR/commit and deployment. Protected environments and a durable audit store are still separate work items. No deployment is authorized by the presence of this template.
