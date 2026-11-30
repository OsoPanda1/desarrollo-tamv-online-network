import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import testRunner from "node:test";

const component = await readFile(new URL("../components/research/open-investigations.tsx", import.meta.url), "utf8");
const protocol = await readFile(new URL("../components/research/research-review-protocol.tsx", import.meta.url), "utf8");
const page = await readFile(new URL("../app/investigacion/page.tsx", import.meta.url), "utf8");
const register = await readFile(new URL("../docs/research/open-investigations-register.md", import.meta.url), "utf8");

testRunner("open investigations and review protocol are surfaced on the research page in Spanish and English", () => {
  assert.match(page, /import \{ OpenInvestigations \} from "@\/components\/research\/open-investigations"/);
  assert.match(page, /<OpenInvestigations locale=\{locale\} \/>/);
  assert.match(page, /import \{ ResearchReviewProtocol \} from "@\/components\/research\/research-review-protocol"/);
  assert.match(page, /<ResearchReviewProtocol locale=\{locale\} \/>/);
  assert.match(component, /OPEN RESEARCH REGISTER/);
  assert.match(component, /REGISTRO DE INVESTIGACIONES ABIERTAS/);
  assert.match(protocol, /No implementation without evidence and approval/);
  assert.match(protocol, /Ninguna implementación sin evidencia y aprobación/);
  assert.match(protocol, /Fail closed/);
});

testRunner("the register clearly labels six investigations as incomplete and avoids production claims", () => {
  for (const id of ["architecture", "quantum-bridge", "crypto-agility", "bookpi-tpva", "isabella-crown-soar", "aegis-kineta"]) {
    assert.ok(component.includes('id: "' + id + '"'), "missing investigation " + id);
  }
  assert.match(component, /ABIERTA \/ INCOMPLETA/);
  assert.match(component, /not a claim of implementation, scientific validation, certification, or production readiness/);
  assert.match(component, /no afirma implementación, validación científica, certificación ni preparación para producción/);
  assert.match(component, /not enabled for physical control/);
  assert.match(component, /no habilitada para control físico/);
});

testRunner("the review protocol requires staged review, evidence, risk controls, and explicit approval before implementation", () => {
  for (const gate of ["G0", "G1", "G2", "G3", "G4", "G5", "G6"]) {
    assert.ok(protocol.includes('n: "' + gate + '"'), "missing review gate " + gate);
  }
  for (const phrase of ["audit trail", "independent audit", "No implementation without evidence and approval", "reviewer", "rollback"]) {
    assert.ok(protocol.toLowerCase().includes(phrase.toLowerCase()), "missing protocol safeguard " + phrase);
  }
  assert.match(register, /No se implementará ni desplegará un cambio por el solo hecho de que haya sido propuesto o revisado/);
  assert.match(register, /Fail closed/);
  assert.match(register, /La política descrita solo será una garantía operativa después de su adopción formal/);
});

testRunner("the collaboration protocol distinguishes evidence states and protects sensitive material", () => {
  for (const term of ["TAMV-RI-001", "TAMV-RI-006", "Propuesta", "Implementación parcial", "En validación", "Reproducida", "Pausada / bloqueada"]) {
    assert.ok(register.includes(term), "missing register contract: " + term);
  }
  assert.match(register, /No se usará el término \*\*certificada\*\*/);
  assert.match(register, /no publicar secretos, claves privadas, credenciales/i);
  assert.match(register, /no afirma que exista un foro público de comentarios en tiempo real/);
});
