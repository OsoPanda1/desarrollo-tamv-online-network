# MSR v2 HTTP verification boundary

## Endpoint

`POST /api/v2/msr/receipts/verify`

Accepts a JSON bundle containing:

- `receipt`: an `MSR-RECEIPT-V2` receipt.
- `keys`: a manifest of up to 256 public-key entries.
- `proof` (optional): Merkle inclusion proof.
- `checkpoint` (optional): signed checkpoint.

The endpoint limits the request body to 256 KiB, requires `application/json`, uses server time, returns no-store responses, and reports the verifier's checks rather than translating invalid evidence into success.

## Trust boundary

The endpoint currently verifies against the key manifest supplied in the request. It therefore proves consistency relative to that manifest only. A caller can supply their own key; the endpoint explicitly reports `authoritative_identity_verified: false`. Do not use this endpoint as an authorization decision or as proof of institutional identity.

To provide authoritative verification, configure a server-owned, versioned trust manifest and define key rotation/revocation semantics. That work must not silently change the meaning of existing receipts.

## Intentionally not included

- This verification endpoint does not issue or sign receipts. A separate authenticated issuance endpoint exists at `POST /api/v2/msr/receipts/issue`; it signs submissions and transactionally stores a receipt, idempotency response, and outbox event.
- This verification endpoint does not write MSR receipt, ledger, or checkpoint data. Shared rate-limit middleware may persist operational rate-limit counters when enabled.
- No latest-checkpoint endpoint or durable checkpoint generation.
- No witness quorum, RFC 3161 timestamp, ML-DSA/SLH-DSA, or distributed consensus.
- No claim that a cryptographically intact receipt makes its underlying content true.

Authoritative verification and checkpoint claims require a server-owned trust registry, durable checkpoint generation, reviewed key custody, and integration tests before exposure.
