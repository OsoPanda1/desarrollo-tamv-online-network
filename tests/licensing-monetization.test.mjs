import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  BPS_DENOMINATOR,
  canClaimRoyaltyOnReuse,
  describeRevenueModel,
  getAssetPolicy,
  settleSale,
} from "../lib/licensing/monetization.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");

test("el software Apache-2.0 no puede venderse ni genera regalías por reutilización", () => {
  const policy = getAssetPolicy("public_software");
  assert.equal(policy.mayChargeBuyer, false);
  assert.equal(policy.chargesThirdPartyReuse, false);
  assert.equal(canClaimRoyaltyOnReuse("public_software"), false);
  assert.throws(
    () => settleSale({ assetClass: "public_software", grossCents: 1000 }),
    /PUBLIC_ASSET_CANNOT_BE_SOLD/,
  );
  assert.match(describeRevenueModel("public_software"), /No genera pago por reutilización/);
});

test("la documentación CC BY y los datasets ODbL tampoco pueden monetizarse por reutilización", () => {
  for (const assetClass of ["public_documentation", "public_dataset"]) {
    const policy = getAssetPolicy(assetClass);
    assert.equal(policy.mayChargeBuyer, false);
    assert.equal(canClaimRoyaltyOnReuse(assetClass), false);
    assert.throws(
      () => settleSale({ assetClass, grossCents: 500 }),
      /PUBLIC_ASSET_CANNOT_BE_SOLD/,
    );
  }
});

test("una venta de marketplace reparte 75/15/10 sobre el neto y suma exactamente el neto", () => {
  const settlement = settleSale({ assetClass: "marketplace_listing", grossCents: 10_000 });
  assert.equal(settlement.netCents, 10_000);
  assert.equal(settlement.creatorCents, 7_500);
  assert.equal(settlement.communityCents, 1_500);
  assert.equal(settlement.treasuryCents, 1_000);
  assert.equal(settlement.platformCents, 2_500);
  assert.equal(
    settlement.creatorCents + settlement.communityCents + settlement.treasuryCents,
    settlement.netCents,
  );
});

test("la comisión del procesador y las devoluciones reducen el neto antes del reparto", () => {
  const settlement = settleSale({
    assetClass: "marketplace_listing",
    grossCents: 10_000,
    processorFeeCents: 320,
    refundedCents: 1_000,
  });
  assert.equal(settlement.netCents, 8_680);
  assert.equal(settlement.creatorCents, 6_510);
  assert.equal(settlement.communityCents, 1_302);
  assert.equal(settlement.treasuryCents, 868);
  assert.equal(
    settlement.creatorCents + settlement.communityCents + settlement.treasuryCents,
    8_680,
  );
});

test("el reparto del marketplace nunca baja del 75 % ni acepta un porcentaje inválido", () => {
  assert.throws(
    () => settleSale({ assetClass: "marketplace_listing", grossCents: 10_000, creatorShareBps: 7_499 }),
    /INVALID_CREATOR_SHARE/,
  );
  assert.throws(
    () => settleSale({ assetClass: "marketplace_listing", grossCents: 10_000, creatorShareBps: 10_001 }),
    /INVALID_CREATOR_SHARE/,
  );
  const improved = settleSale({
    assetClass: "marketplace_listing",
    grossCents: 10_000,
    creatorShareBps: 8_000,
  });
  assert.equal(improved.creatorCents, 8_000);
  assert.equal(improved.communityCents, 1_200);
  assert.equal(improved.treasuryCents, 800);
});

test("el reparto es entero y consistente en todos los importes probados", () => {
  for (const grossCents of [0, 1, 7, 99, 100, 101, 1_001, 12_345, 999_999]) {
    const settlement = settleSale({
      assetClass: "marketplace_listing",
      grossCents,
      processorFeeCents: Math.floor(grossCents * 0.029),
      refundedCents: grossCents > 500 ? 13 : 0,
    });
    assert.ok(Number.isInteger(settlement.creatorCents));
    assert.ok(Number.isInteger(settlement.communityCents));
    assert.ok(Number.isInteger(settlement.treasuryCents));
    assert.ok(settlement.creatorCents >= 0);
    assert.ok(settlement.communityCents >= 0);
    assert.ok(settlement.treasuryCents >= 0);
    assert.equal(
      settlement.creatorCents + settlement.communityCents + settlement.treasuryCents,
      settlement.netCents,
    );
    assert.equal(settlement.netCents + settlement.processorFeeCents + settlement.refundedCents, grossCents);
  }
});

test("las comisiones no pueden superar el importe cobrado", () => {
  assert.throws(
    () => settleSale({
      assetClass: "marketplace_listing",
      grossCents: 100,
      processorFeeCents: 80,
      refundedCents: 30,
    }),
    /FEES_EXCEED_GROSS/,
  );
});

test("los módulos privados exigen anexo firmado y no se confunden con la reutilización abierta", () => {
  const policy = getAssetPolicy("private_module");
  assert.equal(policy.mayChargeBuyer, true);
  assert.equal(policy.requiresSignedAnnex, true);
  assert.equal(policy.chargesThirdPartyReuse, true);
  const settlement = settleSale({ assetClass: "private_module", grossCents: 5_000 });
  assert.equal(settlement.creatorCents, 0);
  assert.equal(settlement.treasuryCents, 5_000);
});

test("los servicios profesionales se cobran por contrato, no como regalía sobre el código", () => {
  const policy = getAssetPolicy("professional_service");
  assert.equal(policy.mayChargeBuyer, true);
  assert.equal(policy.chargesThirdPartyReuse, false);
  assert.match(describeRevenueModel("professional_service"), /contrato/i);
});

test("los puntos base de la política son coherentes con el derecho a cobrar", () => {
  for (const assetClass of [
    "public_software",
    "public_documentation",
    "public_dataset",
    "private_module",
    "marketplace_listing",
    "professional_service",
  ]) {
    const policy = getAssetPolicy(assetClass);
    if (!policy.mayChargeBuyer) {
      assert.equal(policy.creatorShareBps, 0);
      assert.equal(policy.communityShareBps, 0);
      assert.equal(policy.treasuryShareBps, 0);
      continue;
    }
    assert.equal(
      policy.creatorShareBps + policy.communityShareBps + policy.treasuryShareBps,
      BPS_DENOMINATOR,
    );
  }
});

test("la documentación declara el alcance real y no promete regalías sobre material abierto", () => {
  const model = read("docs/legal/MONETIZATION-MODEL.md");
  assert.match(model, /no genera pago por reutilización/i);
  assert.match(model, /75 %/);
  assert.match(model, /neto/i);
  assert.match(model, /no es una regalía/i);
  assert.match(model, /No implementado/i);

  const licenses = read("LICENSES.md");
  assert.match(licenses, /Commercial boundary/);
  assert.match(licenses, /75 % net creator share/);

  const licenseMap = read("LICENSES/README.md");
  assert.match(licenseMap, /no puede/i);
  assert.match(licenseMap, /regalía/i);

  const msr = read("tamv-msr/README.md");
  assert.doesNotMatch(msr, /Sí, verificado en claro por el nodo/);
  assert.match(msr, /no es una regalía legal/i);
  assert.match(msr, /MONETIZATION-MODEL\.md/);
});

test("la integración de producción ya no presenta el 75 % como capacidad verificada", () => {
  const integration = read("docs/architecture/tamv-production-integration-v1.md");
  assert.doesNotMatch(integration, /EC01 \| Economía \(split 75\/25, créditos, subastas\) \| L1 \| No verificado/);
  assert.match(integration, /marketplace/);
  assert.match(integration, /MONETIZATION-MODEL\.md/);
});
