import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGES = {
  production: "com.banjosite.banjo",
  preview: "com.banjosite.banjodev",
};

export function normalizeSha256Fingerprint(value) {
  if (typeof value !== "string") return null;
  const compact = value.trim().toUpperCase().replaceAll(":", "");
  if (!/^[A-F0-9]{64}$/.test(compact)) return null;
  return compact.match(/.{2}/g).join(":");
}

export function buildAssetLinks({ productionFingerprint, previewFingerprint }) {
  const fingerprints = {
    production: normalizeSha256Fingerprint(productionFingerprint),
    preview: normalizeSha256Fingerprint(previewFingerprint),
  };

  for (const [environment, fingerprint] of Object.entries(fingerprints)) {
    if (!fingerprint) {
      throw new Error(`A valid ${environment} Android SHA-256 fingerprint is required`);
    }
  }

  return Object.entries(PACKAGES).map(([environment, packageName]) => ({
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: packageName,
      sha256_cert_fingerprints: [fingerprints[environment]],
    },
  }));
}

function readArg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const contents = buildAssetLinks({
    productionFingerprint:
      readArg("--production") ||
      process.env.ANDROID_APP_LINK_SHA256_FINGERPRINT_PRODUCTION,
    previewFingerprint:
      readArg("--preview") ||
      process.env.ANDROID_APP_LINK_SHA256_FINGERPRINT_PREVIEW,
  });
  const output = readArg("--output") || ".well-known/assetlinks.json";
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(contents, null, 2)}\n`, "utf8");
  console.info(`Generated ${output} for Banjo production and preview`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await main();
}
