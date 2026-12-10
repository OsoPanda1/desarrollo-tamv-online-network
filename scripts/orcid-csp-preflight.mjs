#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { loadOrcidConfig } from "../lib/orcid/config.ts"
import { loadOrcidTokenEncryptionKey } from "../lib/orcid/token-crypto.ts"

const root = process.cwd()
const jsonMode = process.argv.includes("--json")
const strict = process.argv.includes("--strict")
const exists = (path) => existsSync(resolve(root, path))
const read = (path) => {
  try { return readFileSync(resolve(root, path), "utf8") } catch { return "" }
}
const config = loadOrcidConfig(process.env, { allowLoopbackRedirect: process.env.NODE_ENV === "development" })
const encryption = loadOrcidTokenEncryptionKey(process.env)
const callbackPath = "/api/v1/orcid/oauth/callback"
const callbackMatches = config.ok && new URL(config.config.redirectUri).protocol === "https:" && new URL(config.config.redirectUri).pathname === callbackPath
const scopes = config.ok ? config.config.scopes : []
const authForm = read("components/auth-form.tsx")
const hasOrcidSignInProvider = /signIn[.]social/.test(authForm) && /orcid/i.test(authForm)
const checks = [
  {
    id: "oauth_config",
    status: config.ok ? "configured" : config.reason === "not_configured" ? "blocked" : "invalid",
    detail: config.ok ? "OAuth client configuration is structurally valid." : config.detail,
  },
  {
    id: "token_encryption_key",
    status: encryption.ok ? "configured" : "blocked",
    detail: encryption.ok ? "Token encryption key has an accepted format; key material is not displayed." : "ORCID_TOKEN_ENCRYPTION_KEY is missing or invalid.",
  },
  {
    id: "redirect_callback",
    status: callbackMatches ? "configured" : config.ok ? "invalid" : "blocked",
    detail: callbackMatches ? "Configured HTTPS redirect path matches the implemented callback path; the exact URI must still be confirmed in the ORCID client console." : "Register the exact HTTPS callback path " + callbackPath + " in the ORCID client.",
  },
  {
    id: "write_scope",
    status: scopes.includes("/activities/update") ? "configured" : "not_enabled",
    detail: scopes.includes("/activities/update") ? "Write scope is configured; actual ORCID client approval and user consent still require external verification." : "Work writes remain unavailable until /activities/update is approved and explicitly configured.",
  },
  {
    id: "oauth_migration_file",
    status: exists("migrations/0016_orcid_oauth.sql") ? "present_unverified" : "missing",
    detail: "File presence does not prove the migration was applied to the target database.",
  },
  {
    id: "repository_migration_file",
    status: exists("migrations/0023_orcid_repository.sql") ? "present_unverified" : "missing",
    detail: "File presence does not prove the migration was applied to the target database.",
  },
  {
    id: "public_profile_import",
    status: exists("app/api/v1/orcid/profile/import/route.ts") && exists("lib/orcid/profile-import.ts") ? "implemented_preview" : "missing",
    detail: "Public data is previewed; the user must apply and save suggestions. No scheduled import is claimed.",
  },
  {
    id: "orcid_login_signup",
    status: hasOrcidSignInProvider ? "inspect_manually" : "missing",
    detail: "A connected-account link is not equivalent to ORCID sign-in/sign-up. Confirm the actual authentication provider flow before marking this criterion met.",
  },
  {
    id: "administrator_import_controls",
    status: "missing",
    detail: "No complete administrator import policy, schedule, data-type selector or authenticated-ID queue is implemented.",
  },
  {
    id: "downstream_metadata",
    status: exists("app/api/v1/exports/research/route.ts") ? "implemented_needs_consumer_validation" : "missing",
    detail: "Verify the exported authenticated identifier against a real downstream consumer.",
  },
  {
    id: "unauthenticated_display_icon",
    status: exists("public/orcid-id-icon-unauthenticated.svg") && /!authenticated/.test(read("components/orcid/orcid-id-badge.tsx")) && /orcid-id-icon-unauthenticated\\.svg/.test(read("components/orcid/orcid-id-badge.tsx")) ? "present_needs_visual_review" : "missing",
    detail: "The official ORCID unauthenticated iD icon must be obtained from the ORCID Brand Library and used unchanged; the authenticated green icon is not a substitute.",
  },
  {
    id: "csp_readiness_matrix",
    status: exists("docs/architecture/orcid-csp-readiness.md") ? "present" : "missing",
    detail: "The matrix is a gap register, not an ORCID certification or external audit result.",
  },
  {
    id: "public_training_material",
    status: exists("app/docs/orcid-integration/page.tsx") && exists("docs/architecture/orcid-oauth-config.md") ? "partial" : "missing",
    detail: "Operator setup and training materials still require review and completion for the actual deployment.",
  },
]
const blockers = checks.filter((check) => ["blocked", "invalid", "missing", "not_enabled"].includes(check.status))
const report = {
  schema: "tamv.orcid-csp-preflight.v1",
  generatedAt: new Date().toISOString(),
  environment: config.ok ? config.config.environment : process.env.ORCID_ENV === "sandbox" ? "sandbox" : "unknown",
  readyForCertificationRequest: false,
  readyForProductionOAuth: Boolean(config.ok && config.config.environment === "production" && encryption.ok && callbackMatches),
  checks,
  blockers: blockers.map(({ id, status, detail }) => ({ id, status, detail })),
  note: "Static/runtime configuration preflight only. It cannot confirm database migration state, ORCID client approval, real OAuth, email delivery, downstream interoperability, or CSP acceptance.",
}
if (jsonMode) {
  process.stdout.write(JSON.stringify(report, null, 2) + "\n")
} else {
  process.stdout.write("TAMV ORCID CSP preflight\n")
  process.stdout.write("Environment: " + report.environment + "\n")
  process.stdout.write("Production OAuth config: " + (report.readyForProductionOAuth ? "STRUCTURALLY READY" : "BLOCKED") + "\n")
  process.stdout.write("CSP certification request: NOT READY / NOT CERTIFIED\n\n")
  for (const check of checks) process.stdout.write("[" + check.status.toUpperCase() + "] " + check.id + ": " + check.detail + "\n")
  process.stdout.write("\nNote: this preflight cannot verify external ORCID or database state.\n")
}
if (strict && (!report.readyForProductionOAuth || blockers.length > 0)) process.exitCode = 1
