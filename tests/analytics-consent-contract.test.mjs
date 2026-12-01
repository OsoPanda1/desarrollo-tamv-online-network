import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const layoutUrl = new URL("../app/layout.tsx", import.meta.url);
const consentUrl = new URL("../components/privacy/analytics-consent.tsx", import.meta.url);
const privacyUrl = new URL("../app/privacidad/page.tsx", import.meta.url);

test("analytics and speed insights are gated by explicit consent", async () => {
  const [layout, component, privacy] = await Promise.all([
    readFile(layoutUrl, "utf8"),
    readFile(consentUrl, "utf8"),
    readFile(privacyUrl, "utf8"),
  ]);
  assert.match(layout, /<AnalyticsConsent\s*\/>/u);
  assert.doesNotMatch(layout, /<Analytics\s*\/>|<SpeedInsights\s*\/>/u);
  assert.match(component, /consent === "accepted"/u);
  const acceptedProductionBranch = component.slice(component.indexOf('process.env.NODE_ENV === "production" && consent === "accepted"'), component.indexOf("{open ? ("));
  assert.match(acceptedProductionBranch, /<Analytics\s*\/>/u);
  assert.match(acceptedProductionBranch, /<SpeedInsights\s*\/>/u);
  assert.match(component, /requestedLocale === "en"/u);
  assert.match(component, /firstActionRef\.current\?\.focus\(\)/u);
  assert.match(component, /addEventListener\("storage"/u);
  assert.match(component, /event\.oldValue === "accepted"/u);
  assert.match(component, /window\.location\.reload\(\)/u);
  assert.match(component, /localStorage\.getItem\(CONSENT_KEY\)/u);
  assert.match(component, /choose\("rejected"\)/u);
  assert.match(component, /choose\("accepted"\)/u);
  assert.match(component, /let initialConsent: Consent = "unknown"/u);
  assert.match(component, /setConsent\(initialConsent\)/u);
  assert.match(component, /setOpen\(initialConsent === "unknown"\)/u);
  assert.match(component, /Fail closed/u);
  assert.match(privacy, /tamv:analytics-consent:v1/u);
  assert.match(privacy, /revocar su decisión/u);
});
