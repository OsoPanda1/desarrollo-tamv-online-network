import test from "node:test";
import assert from "node:assert/strict";

import {
  COLLABORATION_POLICY_VERSION,
  PROJECT_ROLE_PERMISSIONS,
  checkProjectAccess,
  isValidIsoTimestamp,
  matchesAllowedPath,
  normalizeRepositoryPath,
  permissionLevelForRole,
} from "../lib/collaboration/policy.ts";

const AT_UTC = "2026-11-28T12:00:00.000Z";
const VALID_SHA512 = "a".repeat(128);
const ACTIONS = ["read", "write", "review"];

function makeCollaborator(overrides = {}) {
  return {
    status: "active",
    claVersion: "TAMV-CLA-1.0.0",
    claSha512: VALID_SHA512,
    claSignedAtUtc: "2026-11-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeGrant(overrides = {}) {
  return {
    projectId: "tamv-online-network",
    role: "developer",
    allowedPaths: ["src/**"],
    status: "active",
    startsAtUtc: "2026-11-01T00:00:00.000Z",
    expiresAtUtc: null,
    ...overrides,
  };
}

function makeInput(overrides = {}) {
  return {
    collaborator: makeCollaborator(),
    grant: makeGrant(),
    requestedPath: "src/index.ts",
    requestedAction: "read",
    atUtc: AT_UTC,
    ...overrides,
  };
}

test("exporta la versión y la matriz de permisos esperadas", () => {
  assert.equal(COLLABORATION_POLICY_VERSION, "TAMV-COL-1.0.0");
  assert.deepEqual(PROJECT_ROLE_PERMISSIONS.admin, ["read", "write", "review"]);
  assert.deepEqual(PROJECT_ROLE_PERMISSIONS.reviewer, ["read", "review"]);
  assert.deepEqual(PROJECT_ROLE_PERMISSIONS.external_cocreator, ["read", "write"]);
});

test("valida timestamps ISO completos sin aceptar fechas ni offsets imposibles", () => {
  for (const value of [
    "2026-11-28T12:00:00Z",
    "2024-02-29T23:59:59.123456Z",
    "2026-11-28T13:00:00+01:00",
    "2026-11-28T10:30:00-01:30",
  ]) {
    assert.equal(isValidIsoTimestamp(value), true, value);
  }
  for (const value of [
    "2026-11-28",
    "2026-11-28 12:00:00Z",
    "2026-11-28T12:00:00z",
    "2026-02-29T12:00:00Z",
    "2026-04-31T12:00:00Z",
    "2026-11-28T12:60:00Z",
    "2026-11-28T12:00:60Z",
    "2026-11-28T12:00:00+24:00",
    "2026-11-28T12:00:00+01:60",
    "2026-11-28T12:00:00",
  ]) {
    assert.equal(isValidIsoTimestamp(value), false, value);
  }
});

test("normaliza solo rutas relativas POSIX canónicas y conserva su texto", () => {
  const validPaths = [
    "README.md",
    "src/index.ts",
    "Src/Archivo.TS",
    "docs/guia con espacios.md",
    "literal%2Fsegment.md",
    "literal%2e%2e.md",
    "foo:bar",
  ];

  for (const path of validPaths) {
    assert.equal(normalizeRepositoryPath(path), path);
  }
});

test("rechaza rutas absolutas, ambiguas, vacías o con segmentos no canónicos", () => {
  const invalidPaths = [
    "",
    "/archivo.ts",
    "//servidor/archivo.ts",
    "C:/repo/archivo.ts",
    "C:archivo.ts",
    "src/C:/archivo.ts",
    "src\\archivo.ts",
    "src//archivo.ts",
    "./src/archivo.ts",
    "src/./archivo.ts",
    "src/../archivo.ts",
    ".",
    "..",
    "src/archivo.ts/",
    " src/archivo.ts",
    "src/archivo.ts ",
    "\tsrc/archivo.ts",
    "src/archivo.ts\n",
    "src/archivo\u0000.ts",
    "src/archivo\u0085.ts",
  ];

  for (const path of invalidPaths) {
    assert.equal(normalizeRepositoryPath(path), null, path);
  }
});

test("aplica globstars sobre cero o más segmentos completos", () => {
  assert.equal(matchesAllowedPath("connectors/archivo.ts", "connectors/**"), true);
  assert.equal(matchesAllowedPath("connectors/sub/archivo.ts", "connectors/**"), true);
  assert.equal(matchesAllowedPath("connectors-other/archivo.ts", "connectors/**"), false);
  assert.equal(matchesAllowedPath("a.ts", "**/*.ts"), true);
  assert.equal(matchesAllowedPath("src/a.ts", "**/*.ts"), true);
  assert.equal(matchesAllowedPath("src/deep/a.ts", "**/*.ts"), true);
  assert.equal(matchesAllowedPath("src/deep/a.tsx", "**/*.ts"), false);
  assert.equal(matchesAllowedPath("foo/bar", "foo/**/bar"), true);
  assert.equal(matchesAllowedPath("foo/a/b/bar", "foo/**/bar"), true);
  assert.equal(matchesAllowedPath("foo/a/bar/b", "foo/**/bar"), false);
});

test("limita asteriscos e interrogantes a un segmento y los patrones simples a la raíz", () => {
  assert.equal(matchesAllowedPath("a.ts", "*.ts"), true);
  assert.equal(matchesAllowedPath("src/a.ts", "*.ts"), false);
  assert.equal(matchesAllowedPath("src/a.ts", "src/*.ts"), true);
  assert.equal(matchesAllowedPath("src/deep/a.ts", "src/*.ts"), false);
  assert.equal(matchesAllowedPath("src/a.ts", "src/?.ts"), true);
  assert.equal(matchesAllowedPath("src/ab.ts", "src/?.ts"), false);
  assert.equal(matchesAllowedPath("a.ts", "a.ts"), true);
  assert.equal(matchesAllowedPath("src/a.ts", "a.ts"), false);
  assert.equal(matchesAllowedPath("src/a+b.ts", "src/a+b.ts"), true);
});

test("rechaza patrones y rutas de glob inválidos sin lanzar errores", () => {
  const invalidPatterns = [
    "",
    "/**/*.ts",
    "C:/*.ts",
    "src//*.ts",
    "src/../*.ts",
    "src/***.ts",
    "src/a**b.ts",
    "src\\*.ts",
    "**/",
  ];

  for (const pattern of invalidPatterns) {
    assert.equal(matchesAllowedPath("src/a.ts", pattern), false, pattern);
  }
  assert.equal(matchesAllowedPath("../src/a.ts", "**/*.ts"), false);
  assert.equal(matchesAllowedPath("src//a.ts", "**/*.ts"), false);
});

test("respeta todas las combinaciones de rol y acción", () => {
  const expectedActions = {
    admin: ["read", "write", "review"],
    project_owner: ["read", "write", "review"],
    developer: ["read", "write"],
    reviewer: ["read", "review"],
    read_only: ["read"],
    external_cocreator: ["read", "write"],
  };
  const expectedLevels = {
    admin: "contribute",
    project_owner: "contribute",
    developer: "contribute",
    reviewer: "review",
    read_only: "read",
    external_cocreator: "contribute",
  };

  for (const [role, actions] of Object.entries(expectedActions)) {
    assert.equal(permissionLevelForRole(role), expectedLevels[role]);
    for (const action of ACTIONS) {
      const decision = checkProjectAccess(
        makeInput({
          grant: makeGrant({ role }),
          requestedAction: action,
        }),
      );
      const expectedAllowed = actions.includes(action);
      assert.equal(decision.allowed, expectedAllowed, `${role}:${action}`);
      if (expectedAllowed) {
        assert.equal(decision.permissionLevel, expectedLevels[role]);
        assert.equal(decision.reason, "acceso_permitido");
      } else {
        assert.equal(decision.reason, "accion_no_permitida");
      }
    }
  }
});

test("una concesión reviewer nunca permite write", () => {
  const decision = checkProjectAccess(
    makeInput({
      grant: makeGrant({ role: "reviewer" }),
      requestedAction: "write",
    }),
  );

  assert.equal(decision.allowed, false);
  assert.equal(decision.reason, "accion_no_permitida");
  assert.equal(decision.normalizedPath, "src/index.ts");
});

test("deniega colaboradores que no están active", () => {
  for (const status of ["suspended", "revoked", "alumni"]) {
    const decision = checkProjectAccess(
      makeInput({ collaborator: makeCollaborator({ status }) }),
    );
    assert.equal(decision.allowed, false, status);
    assert.equal(decision.reason, "colaborador_inactivo", status);
  }
});

test("deniega CLA incompleto o malformado", () => {
  const invalidClaStates = [
    { claVersion: null },
    { claVersion: "   " },
    { claSha512: null },
    { claSha512: "a".repeat(127) },
    { claSha512: "A".repeat(128) },
    { claSha512: "g".repeat(128) },
    { claSignedAtUtc: null },
    { claSignedAtUtc: "2026-02-30T00:00:00.000Z" },
    { claSignedAtUtc: "2026-11-01" },
  ];

  for (const overrides of invalidClaStates) {
    const decision = checkProjectAccess(
      makeInput({ collaborator: makeCollaborator(overrides) }),
    );
    assert.equal(decision.allowed, false);
    assert.equal(decision.reason, "cla_requerido");
  }
});

test("acepta CLA válido con SHA-512 minúscula y fecha ISO válida", () => {
  const decision = checkProjectAccess(
    makeInput({
      collaborator: makeCollaborator({
        claVersion: "TAMV-CLA-2.0.0",
        claSha512: "0123456789abcdef".repeat(8),
        claSignedAtUtc: "2024-02-29T23:59:59.123Z",
      }),
    }),
  );

  assert.equal(decision.allowed, true);
});

test("deniega concesión ausente, revocada o con proyecto vacío", () => {
  const cases = [
    { grant: null, reason: "concesion_inactiva" },
    { grant: makeGrant({ status: "revoked" }), reason: "concesion_inactiva" },
    { grant: makeGrant({ projectId: "" }), reason: "proyecto_invalido" },
    { grant: makeGrant({ projectId: "   " }), reason: "proyecto_invalido" },
  ];

  for (const { grant, reason } of cases) {
    const decision = checkProjectAccess(makeInput({ grant }));
    assert.equal(decision.allowed, false);
    assert.equal(decision.reason, reason);
  }
});

test("deniega concesión vencida o que vence en el instante de acceso", () => {
  const expiredAtValues = [
    "2026-11-28T11:59:59.999Z",
    AT_UTC,
    "2026-11-28T13:00:00+01:00",
  ];

  for (const expiresAtUtc of expiredAtValues) {
    const decision = checkProjectAccess(
      makeInput({ grant: makeGrant({ expiresAtUtc }) }),
    );
    assert.equal(decision.allowed, false);
    assert.equal(decision.reason, "concesion_vencida");
  }
});

test("deniega concesiones futuras y fechas de inicio inválidas", () => {
  const future = checkProjectAccess(
    makeInput({ grant: makeGrant({ startsAtUtc: "2026-11-28T12:00:00.001Z" }) }),
  );
  const invalid = checkProjectAccess(
    makeInput({ grant: makeGrant({ startsAtUtc: "2026-02-30T00:00:00.000Z" }) }),
  );

  assert.equal(future.allowed, false);
  assert.equal(future.reason, "concesion_aun_no_vigente");
  assert.equal(invalid.allowed, false);
  assert.equal(invalid.reason, "inicio_invalido");
});

test("deniega vencimiento inválido y acepta uno futuro", () => {
  const invalid = checkProjectAccess(
    makeInput({ grant: makeGrant({ expiresAtUtc: "2026-02-30T00:00:00.000Z" }) }),
  );
  const valid = checkProjectAccess(
    makeInput({ grant: makeGrant({ expiresAtUtc: "2026-11-28T12:00:00.001Z" }) }),
  );

  assert.equal(invalid.allowed, false);
  assert.equal(invalid.reason, "vencimiento_invalido");
  assert.equal(valid.allowed, true);
});

test("deniega timestamp de acceso inválido", () => {
  const invalidTimestamps = [
    "",
    "2026-11-28",
    "2026-02-30T12:00:00.000Z",
    "2026-11-28T24:00:00.000Z",
    "2026-11-28T12:00:00",
    "no-es-una-fecha",
  ];

  for (const atUtc of invalidTimestamps) {
    const decision = checkProjectAccess(makeInput({ atUtc }));
    assert.equal(decision.allowed, false, atUtc);
    assert.equal(decision.reason, "momento_invalido", atUtc);
  }
});

test("deniega ruta inválida, fuera de alcance o sin patrones permitidos", () => {
  const invalidPath = checkProjectAccess(makeInput({ requestedPath: "../secreto.ts" }));
  const outsideScope = checkProjectAccess(makeInput({ requestedPath: "otro/index.ts" }));
  const emptyScope = checkProjectAccess(
    makeInput({ grant: makeGrant({ allowedPaths: [] }) }),
  );

  assert.equal(invalidPath.allowed, false);
  assert.equal(invalidPath.reason, "ruta_invalida");
  assert.equal(outsideScope.allowed, false);
  assert.equal(outsideScope.reason, "fuera_de_alcance");
  assert.equal(emptyScope.allowed, false);
  assert.equal(emptyScope.reason, "fuera_de_alcance");
});

test("devuelve una decisión permitida completa", () => {
  const decision = checkProjectAccess(makeInput());

  assert.deepEqual(decision, {
    allowed: true,
    reason: "acceso_permitido",
    permissionLevel: "contribute",
    normalizedPath: "src/index.ts",
  });
});
