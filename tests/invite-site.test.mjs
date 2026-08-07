import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  buildAssetLinks,
  normalizeSha256Fingerprint,
} from "../scripts/generate-assetlinks.mjs";

const APP_STORE_URL = "https://apps.apple.com/us/app/banjo-ai/id6756633069";
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.banjosite.banjo";
const FINGERPRINT = Array.from({ length: 32 }, (_, index) =>
  index.toString(16).padStart(2, "0"),
).join(":");

test("AASA authorizes production and preview apps for invite paths", async () => {
  const association = JSON.parse(
    await readFile(".well-known/apple-app-site-association", "utf8"),
  );
  assert.deepEqual(
    association.applinks.details.map(({ appID, paths }) => ({ appID, paths })),
    [
      { appID: "27J57M3M6N.com.banjosite.banjo", paths: ["*"] },
      { appID: "27J57M3M6N.com.banjosite.banjodev", paths: ["*"] },
    ],
  );
});

test("nested invite URLs redirect safely to the static landing page", async () => {
  const notFound = await readFile("404.html", "utf8");
  assert.match(notFound, /\/invite\\\/\(\[A-Za-z0-9_-\]/);
  assert.match(notFound, /\{8,64\}/);
  assert.match(notFound, /\/invite\/\?code=/);
  assert.doesNotMatch(notFound, /localStorage|document\.cookie/);
});

test("landing page exposes both real stores and safe app fallback", async () => {
  const landing = await readFile("invite/index.html", "utf8");
  const script = await readFile("assets/invite.js", "utf8");
  assert.match(landing, /Join me on Banjo/);
  assert.match(landing, /property="og:image"/);
  assert.ok(landing.includes(APP_STORE_URL));
  assert.ok(landing.includes(PLAY_STORE_URL));
  assert.ok(script.includes(APP_STORE_URL));
  assert.ok(script.includes(PLAY_STORE_URL));
  assert.match(script, /myapp:\/\/invite\//);
  assert.match(script, /FBAN\|FBAV\|Instagram/);
  assert.match(script, /window\.location\.replace\(storeUrl\)/);
  assert.match(script, /isIos \? APP_STORE_URL : PLAY_STORE_URL/);
  assert.match(script, /\/android\/i/);
  assert.match(script, /\/iphone\|ipad\|ipod\/i/);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|localStorage|document\.cookie/);
});

test("assetlinks generation requires and normalizes both fingerprints", () => {
  assert.equal(normalizeSha256Fingerprint(FINGERPRINT.toLowerCase()), FINGERPRINT.toUpperCase());
  assert.throws(
    () => buildAssetLinks({ productionFingerprint: FINGERPRINT }),
    /preview Android SHA-256/,
  );
  const assetLinks = buildAssetLinks({
    productionFingerprint: FINGERPRINT,
    previewFingerprint: FINGERPRINT,
  });
  assert.deepEqual(
    assetLinks.map(({ target }) => target.package_name),
    ["com.banjosite.banjo", "com.banjosite.banjodev"],
  );
});
