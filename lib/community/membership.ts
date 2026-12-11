/**
 * Community membership and research-track acceptance — pure policy.
 *
 * This file does not read the database, the filesystem or Next.js. It is the
 * single source of truth for the allowed states and transitions so routes, UI
 * and tests cannot drift apart.
 *
 * What an acceptance means here:
 *   - `member` records that a person was accepted into community participation.
 *   - `research` records that a person was accepted onto the research track.
 *
 * Neither label verifies an academic identity, awards a degree, certifies a
 * researcher, creates a legal entity or obtains a ROR ID. Those require
 * evidence and human decisions outside this repository.
 */

export type CommunityTrack = "member" | "research";

export type CommunityApplicationStatus =
  | "submitted"
  | "under_review"
  | "accepted"
  | "declined"
  | "withdrawn";

export type CommunityMembershipStatus = "active" | "suspended" | "revoked";

export type CommunityReviewOutcome = "under_review" | "accepted" | "declined";

export type CommunityReviewerRole = "reviewer" | "editor" | "admin";

export const COMMUNITY_TRACKS: readonly CommunityTrack[] = Object.freeze(["member", "research"]);

export const COMMUNITY_APPLICATION_STATUSES: readonly CommunityApplicationStatus[] = Object.freeze([
  "submitted",
  "under_review",
  "accepted",
  "declined",
  "withdrawn",
]);

export const COMMUNITY_MEMBERSHIP_STATUSES: readonly CommunityMembershipStatus[] = Object.freeze([
  "active",
  "suspended",
  "revoked",
]);

/** Declared limits, also used by validation and the UI. */
export const COMMUNITY_MEMBERSHIP_LIMITS = Object.freeze({
  displayNameMin: 2,
  displayNameMax: 100,
  statementMin: 80,
  statementMax: 4000,
  contributionMin: 20,
  contributionMax: 2000,
  linksMax: 5,
  decisionNoteMin: 10,
  decisionNoteMax: 2000,
  applicationsPerDay: 3,
});

export const COMMUNITY_TRACK_LABELS: Record<CommunityTrack, { es: string; en: string; descriptionEs: string; descriptionEn: string }> = {
  member: {
    es: "Miembro de comunidad",
    en: "Community member",
    descriptionEs: "Participación en el foro, proyectos abiertos y actividades comunitarias. No acredita identidad académica.",
    descriptionEn: "Participation in the forum, open projects and community activities. It does not verify academic identity.",
  },
  research: {
    es: "Ruta de investigación",
    en: "Research track",
    descriptionEs: "Aceptación para colaborar en líneas de investigación. No sustituye revisión por pares, verificación ORCID ni evaluación institucional.",
    descriptionEn: "Acceptance to collaborate on research lines. It does not replace peer review, ORCID verification or institutional evaluation.",
  },
};

export const COMMUNITY_APPLICATION_STATUS_LABELS: Record<CommunityApplicationStatus, string> = {
  submitted: "Enviada",
  under_review: "En revisión",
  accepted: "Aceptada",
  declined: "No aceptada",
  withdrawn: "Retirada",
};

export const COMMUNITY_MEMBERSHIP_STATUS_LABELS: Record<CommunityMembershipStatus, string> = {
  active: "Activa",
  suspended: "Suspendida",
  revoked: "Revocada",
};

const APPLICATION_TRANSITIONS: Record<CommunityApplicationStatus, readonly CommunityApplicationStatus[]> = {
  submitted: ["under_review", "accepted", "declined", "withdrawn"],
  under_review: ["accepted", "declined", "withdrawn"],
  accepted: [],
  declined: [],
  withdrawn: [],
};

export function isCommunityTrack(value: unknown): value is CommunityTrack {
  return typeof value === "string" && (COMMUNITY_TRACKS as readonly string[]).includes(value);
}

export function isCommunityApplicationStatus(value: unknown): value is CommunityApplicationStatus {
  return typeof value === "string" && (COMMUNITY_APPLICATION_STATUSES as readonly string[]).includes(value);
}

export function isCommunityMembershipStatus(value: unknown): value is CommunityMembershipStatus {
  return typeof value === "string" && (COMMUNITY_MEMBERSHIP_STATUSES as readonly string[]).includes(value);
}

export function isCommunityReviewOutcome(value: unknown): value is CommunityReviewOutcome {
  return value === "under_review" || value === "accepted" || value === "declined";
}

export function isCommunityReviewerRole(value: unknown): value is CommunityReviewerRole {
  return value === "reviewer" || value === "editor" || value === "admin";
}

export function canTransitionApplication(
  from: CommunityApplicationStatus,
  to: CommunityApplicationStatus,
): boolean {
  return APPLICATION_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canWithdrawApplication(status: CommunityApplicationStatus): boolean {
  return canTransitionApplication(status, "withdrawn");
}

/** A reviewer may move a submitted application straight to accepted/declined. */
export function reviewOutcomeToStatus(outcome: CommunityReviewOutcome): CommunityApplicationStatus {
  return outcome;
}

export function applicationIsOpen(status: CommunityApplicationStatus): boolean {
  return status === "submitted" || status === "under_review";
}

export function membershipIsLive(status: CommunityMembershipStatus): boolean {
  return status === "active" || status === "suspended";
}

export function selfReviewForbidden(actorUserId: string, applicantUserId: string): boolean {
  return actorUserId === applicantUserId;
}
