import test from "node:test";
import assert from "node:assert/strict";
import {
  canTransitionContribution,
  reviewGate,
  requiredReviewKinds,
} from "../lib/collaboration/workflow.ts";

function contribution(overrides = {}) {
  return {
    state: "review",
    revision: 2,
    scanStatus: "passed",
    scanEvidenceSha256: "c".repeat(64),
    externalCode: true,
    proposerId: "author",
    stagingPrNumber: 42,
    headSha: "a".repeat(40),
    baseSha: "b".repeat(40),
    ...overrides,
  };
}

function reviews() {
  return [
    { kind: "security", outcome: "approved", reviewerId: "security-reviewer", revision: 2, conflictOfInterest: false },
    { kind: "license", outcome: "approved", reviewerId: "license-reviewer", revision: 2, conflictOfInterest: false },
    { kind: "interface", outcome: "approved", reviewerId: "interface-reviewer", revision: 2, conflictOfInterest: false },
    { kind: "general", outcome: "approved", reviewerId: "general-reviewer", revision: 2, conflictOfInterest: false },
  ];
}

test("exige seguridad, licencia, interfaz y revisión general para código externo", () => {
  assert.deepEqual(requiredReviewKinds(true), ["security", "license", "interface", "general"]);
  assert.deepEqual(requiredReviewKinds(false), ["security", "general"]);
});

test("requiere escaneo aprobado antes de aceptar revisiones", () => {
  const gate = reviewGate(contribution({ scanStatus: "pending" }), reviews());
  assert.equal(gate.allowed, false);
  assert.equal(gate.reason, "escaneo_requerido");
});

test("requiere evidencia del escaneo vinculada al head y base SHA antes de revisar o autorizar", () => {
  for (const overrides of [{ headSha: null }, { baseSha: null }, { scanEvidenceSha256: null }]) {
    assert.equal(reviewGate(contribution(overrides), reviews()).reason, "evidencia_git_requerida");
    const transition = canTransitionContribution({
      contribution: contribution({ state: "development", ...overrides }),
      toState: "review",
      reviews: reviews(),
    });
    assert.equal(transition.reason, "evidencia_git_requerida");
  }
});

test("rechaza revisiones de otra revisión, conflictivas o del autor", () => {
  const stale = reviews().map((review) => ({ ...review, revision: 1 }));
  const conflicted = reviews().map((review, index) => ({ ...review, conflictOfInterest: index === 0 }));
  const selfReview = reviews().map((review, index) => ({ ...review, reviewerId: index === 0 ? "author" : review.reviewerId }));

  assert.equal(reviewGate(contribution(), stale).reason, "revisiones_incompletas");
  assert.equal(reviewGate(contribution(), conflicted).reason, "revisiones_incompletas");
  assert.equal(reviewGate(contribution(), selfReview).reason, "revisiones_incompletas");
});

test("exige al menos dos revisores independientes y distintos del autor", () => {
  const singleReviewer = reviews().map((review) => ({ ...review, reviewerId: "one-reviewer" }));
  const gate = reviewGate(contribution(), singleReviewer);
  assert.equal(gate.allowed, false);
  assert.equal(gate.reason, "revision_independiente_requerida");
  assert.equal(gate.independentReviewers, 1);
  assert.equal(reviewGate(contribution(), reviews()).allowed, true);
});

test("no permite entrar a revisión sin escaneo ni autorizar sin PR", () => {
  const noScan = canTransitionContribution({ contribution: contribution({ state: "development", scanStatus: "failed" }), toState: "review" });
  const noPr = canTransitionContribution({ contribution: contribution({ stagingPrNumber: null }), toState: "authorization", reviews: reviews() });

  assert.equal(noScan.reason, "escaneo_requerido");
  assert.equal(noPr.reason, "pull_request_requerido");
});

test("no permite autorizar ni migrar con revisiones incompletas", () => {
  const incomplete = reviews().slice(0, 2);
  const authorize = canTransitionContribution({ contribution: contribution(), toState: "authorization", reviews: incomplete });
  const migrate = canTransitionContribution({ contribution: contribution({ state: "authorization" }), toState: "migration", reviews: incomplete });

  assert.equal(authorize.reason, "revisiones_incompletas");
  assert.equal(migrate.reason, "revisiones_incompletas");
});

test("solo cierra después de una promoción de producción verificada", () => {
  const open = canTransitionContribution({ contribution: contribution({ state: "migration" }), toState: "closed", reviews: reviews() });
  const verified = canTransitionContribution({
    contribution: contribution({ state: "migration" }),
    toState: "closed",
    reviews: reviews(),
    productionVerified: true,
  });

  assert.equal(open.reason, "promocion_produccion_verificada_requerida");
  assert.equal(verified.allowed, true);
});

test("rechaza saltos de estado y no reabre estados terminales", () => {
  const skip = canTransitionContribution({ contribution: contribution({ state: "submitted" }), toState: "migration", reviews: reviews() });
  const reopen = canTransitionContribution({ contribution: contribution({ state: "closed" }), toState: "review", reviews: reviews() });

  assert.equal(skip.reason, "transicion_no_permitida");
  assert.equal(reopen.reason, "transicion_no_permitida");
});
