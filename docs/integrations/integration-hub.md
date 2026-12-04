# TAMV Integration Hub — capability and activation ledger

## Purpose

The authenticated route /portal/integraciones exposes a conservative registry of provider capabilities. It separates code paths, server-side environment configuration, and externally verified connectivity. The page does not expose secrets and does not claim that a provider is connected merely because a variable exists.

## Provider status semantics

- **configured**: all expected server-side variables are non-empty. This does not prove that a provider installed a webhook or completed an end-to-end transaction.
- **available**: a public read-only metadata search is implemented in the research search path. It does not imply authenticated write access.
- **partial**: a workflow exists but is incomplete, or some required variables are missing.
- **pending**: a provider-specific implementation or configuration remains to be completed.

## Current boundaries

| Provider | Existing capability | Not established by this registry |
| --- | --- | --- |
| GitHub collaboration | Signed pull-request webhook receiver, delivery deduplication and staging-repository policy | Installation in GitHub settings, valid production secrets, successful end-to-end delivery |
| ORCID | OAuth account-linking flow with server-side token handling | Production client registration, live round-trip verification, validation of all works, or publication to ORCID |
| Zenodo | Public metadata search through the research search path | Deposit creation, file uploads, private account access, or a Zenodo webhook |
| Figshare | Public metadata search through the research search path | Authenticated write access, article uploads, or webhook delivery |
| Social Relay | Canonical publication records and an authenticated editorial center | Automated posting to each social network, OAuth scopes, or successful platform-side publication |
| GitHub Discussions / open-source forums | GitHub pull-request collaboration workflow exists separately | Discussions events, Discourse integration, cross-forum moderation, or universal forum support |

## Required activation sequence

1. Configure secrets in the deployment environment or secret manager; never commit them or expose them with a NEXT_PUBLIC_ prefix.
2. For each provider, verify official app registration, callback URL, least-privilege scopes, signature algorithm and delivery retry semantics.
3. Run a staging end-to-end test and record provider delivery ID, response status, timestamp, and redacted evidence.
4. Verify idempotency under duplicate delivery, replay rejection where supported, bounded request size, rate limiting, safe error handling and authorization.
5. Only then mark the integration operational in deployment evidence. The registry reports configuration/capability, not live connectivity.

## HCU visual controls

The HCU CSS layer increases contrast for quarantined nodes, model assumptions, status indicators, edge cards and focus states. Visual severity is an interface cue; it does not replace model validation, empirical evidence, or backend authorization.

## Validation boundary

This change adds a server-rendered registry and visual styling. It does not apply database migrations, create external provider applications, install webhooks, issue social posts, upload datasets, change ORCID records, or deploy to production.
