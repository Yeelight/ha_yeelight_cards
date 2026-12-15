#!/usr/bin/env node
// Cards 发布门禁：校验版本号、HACS 清单、提交的 bundle、双语 README / CHANGELOG 与发布工作流。
// 发布资产是单文件 dist/ha_yeelight_cards.js（HACS 不走 zip_release），
// 所以这里校验的是「dist/ 里只有这一个 JS 且与 hacs.json filename 一致」。
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { bilingualParts, releaseSection } from "./lib/changelog.mjs";

const root = resolve(import.meta.dirname, "..");
const bundleFile = "ha_yeelight_cards.js";
const hacsBadge = "hacs_repository/?owner=Yeelight&repository=ha_yeelight_cards&category=plugin";
const cardTypes = [
  "custom:yeelight-light-card",
  "custom:yeelight-room-card",
  "custom:yeelight-scene-card",
  "custom:yeelight-strip-card",
  "custom:yeelight-health-card",
  "custom:yeelight-channel-card",
  "custom:yeelight-panel-card",
  "custom:yeelight-device-card"
];
const hacs = JSON.parse(readFileSync(join(root, "hacs.json"), "utf8"));
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const readme = readFileSync(join(root, "README.md"), "utf8");
const readmeZh = readFileSync(join(root, "README_zh.md"), "utf8");
const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf8");
const gitignore = readFileSync(join(root, ".gitignore"), "utf8");
const viteConfig = readFileSync(join(root, "vite.config.ts"), "utf8");
const version = packageJson.version;
const distFiles = existsSync(join(root, "dist"))
  ? readdirSync(join(root, "dist")).filter((file) => !file.startsWith(".") && file.endsWith(".js"))
  : [];
const bundlePath = join(root, "dist", bundleFile);
const bundle = existsSync(bundlePath) ? readFileSync(bundlePath, "utf8") : "";
const failures = [];

// 版本与 CHANGELOG
expect(typeof version === "string" && /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version), `package.json version must be a release semver, got ${JSON.stringify(version)}.`);
expect(releaseSection(changelog, "Unreleased") !== null, "CHANGELOG.md must keep a '## Unreleased' section above released versions.");
const releaseNotes = releaseSection(changelog, version);
expect(releaseNotes !== null, `CHANGELOG.md must have a '## ${version}' section matching package.json version.`);
expect(releaseNotes !== null && releaseNotes.length > 0, `CHANGELOG.md '## ${version}' section must not be empty.`);
expect(bilingualParts(releaseNotes ?? "") !== null, `CHANGELOG.md '## ${version}' section must carry '### English' and '### 中文' subsections for the bilingual GitHub Release.`);
if (releaseNotes) {
  const parts = bilingualParts(releaseNotes);
  expect(parts?.english.length > 0, "CHANGELOG.md English release notes must not be empty.");
  expect(parts?.chinese.length > 0 && /\p{Script=Han}/u.test(parts.chinese), "CHANGELOG.md Chinese release notes must contain Chinese text.");
}

// HACS 清单
expect(hacs.name === "Yeelight Cards", "hacs.json name must match the HACS repository display name.");
expect(hacs.filename === bundleFile, `hacs.json filename must be ${bundleFile}.`);
expect(hacs.content_in_root === false, "hacs.json content_in_root must stay false for the dist/ release layout.");
expect(hacs.render_readme === true, "hacs.json must render the README in HACS.");
expect(hacs.zip_release !== true, "hacs.json must not set zip_release: the card pack ships as one JS file.");
expect(!("country" in hacs), "hacs.json must not restrict countries for plugin publication.");
expect(!existsSync(join(root, "custom_components")), "frontend Lovelace plugin must not ship custom_components/.");
expect(readFileSync(join(root, "LICENSE"), "utf8").startsWith("MIT License"), "LICENSE must be the MIT license the READMEs declare.");

// 构建配置与 npm 脚本
expect(packageJson.scripts?.build === "vite build", "package.json build script must run vite build.");
expect(typeof packageJson.scripts?.["test:browser"] === "string", "package.json must keep browser smoke validation.");
expect(packageJson.scripts?.["validate:release"] === "node scripts/validate-release.mjs", "package.json must wire validate:release to scripts/validate-release.mjs.");
expect(packageJson.scripts?.["release:notes"] === "node scripts/release-notes.mjs", "package.json must wire release:notes to scripts/release-notes.mjs.");
expect(viteConfig.includes(`fileName: () => "${bundleFile}"`), `vite.config.ts must emit exactly ${bundleFile}.`);
expect(viteConfig.includes("codeSplitting: false"), "vite.config.ts must keep code splitting off: HACS downloads a single JS file.");

// 提交进仓库的 HACS bundle
expect(gitignore.includes(`!dist/${bundleFile}`), `.gitignore must un-ignore dist/${bundleFile} so HACS can fetch it from the repository.`);
expect(existsSync(bundlePath), `dist/${bundleFile} is missing: run npm run build and commit the bundle.`);
expect(distFiles.length === 1 && distFiles[0] === bundleFile, `dist/ must contain only ${bundleFile}, got: ${distFiles.join(", ") || "(empty)"}.`);
if (existsSync(bundlePath)) {
  const bytes = statSync(bundlePath).size;
  expect(bytes > 10_000, `dist/${bundleFile} is suspiciously small (${bytes} bytes).`);
  expect(bundle.includes("customCards"), "bundle must register card picker metadata through window.customCards.");
  expect(!/^import\s/m.test(bundle) && !bundle.includes("./chunks/"), "bundle must be self-contained: HACS serves it as a single module file.");
  for (const type of cardTypes) {
    const tag = `"${type.replace("custom:", "")}"`;
    expect(bundle.includes(tag), `bundle must define ${type}.`);
  }
}

// 双语 README 同步
for (const [label, text] of [["README.md", readme], ["README_zh.md", readmeZh]]) {
  expect(text.includes("[English](README.md) | [中文](README_zh.md)"), `${label} must link both language READMEs.`);
  expect(text.includes(hacsBadge), `${label} must include the HACS custom repository badge.`);
  expect(text.includes(`/hacsfiles/ha_yeelight_cards/${bundleFile}`), `${label} must document the HACS resource URL.`);
  expect(text.includes(`/local/ha_yeelight_cards/${bundleFile}`), `${label} must document the manual local resource URL.`);
  expect(text.includes("https://github.com/Yeelight/ha_yeelight_cards/releases"), `${label} must point manual installs at GitHub Releases.`);
  expect(text.includes("CHANGELOG.md"), `${label} must link the bilingual changelog.`);
  expect(text.includes("npm run validate:release"), `${label} development block must include the release gate.`);
  expect(text.includes("MIT License"), `${label} must declare the MIT license.`);
  const tableTypes = [...text.matchAll(/^\| `custom:yeelight-[a-z-]+` \|/gm)].map((match) => match[0].trim().split(" ")[1].replaceAll("`", ""));
  expect(
    tableTypes.length === cardTypes.length && cardTypes.every((type) => tableTypes.includes(type)),
    `${label} card table must list exactly the ${cardTypes.length} registered cards, got: ${tableTypes.join(", ") || "(none)"}.`
  );
}

// GitHub Actions 工作流
const validateWorkflow = existsSync(join(root, ".github/workflows/validate.yml")) ? readFileSync(join(root, ".github/workflows/validate.yml"), "utf8") : "";
const releaseWorkflow = existsSync(join(root, ".github/workflows/release.yml")) ? readFileSync(join(root, ".github/workflows/release.yml"), "utf8") : "";
expect(validateWorkflow !== "", "GitHub Actions validate workflow is required for HACS publication.");
expect(releaseWorkflow !== "", "GitHub Actions release workflow is required for repeatable HACS asset publication.");
expect(validateWorkflow.includes("category: plugin"), "HACS validation workflow must use plugin category.");
expect(validateWorkflow.includes("branches: [main]"), "Validate workflow must run on pushes to main and pull requests targeting main.");
expect(validateWorkflow.includes("playwright install --with-deps chromium"), "Validate workflow must install Playwright Chromium before browser smoke.");
expect(validateWorkflow.includes("git diff --exit-code --stat dist/ha_yeelight_cards.js"), "Validate workflow must fail when the committed HACS bundle differs from a fresh build.");
expect(validateWorkflow.includes("validate:release"), "Validate workflow must run the release gate.");
expect(releaseWorkflow.includes('tags: ["v*"]'), "Release workflow must trigger on v* tags.");
expect(releaseWorkflow.includes("playwright install --with-deps chromium"), "Release workflow must install Playwright Chromium before browser smoke.");
expect(releaseWorkflow.includes("git diff --exit-code --stat dist/ha_yeelight_cards.js"), "Release workflow must fail when the committed HACS bundle differs from a fresh build.");
expect(releaseWorkflow.includes("validate:release"), "Release workflow must run the release gate before publishing.");
expect(releaseWorkflow.includes("scripts/release-notes.mjs --tag"), "Release workflow must extract bilingual release notes for the tag being published.");
expect(releaseWorkflow.includes("--verify-tag"), "Release workflow must only publish releases for tags that already exist.");
expect(releaseWorkflow.includes(`gh release upload "$RELEASE_TAG" dist/${bundleFile}`), "Release workflow must attach the HACS JS bundle to the GitHub Release.");

if (failures.length) {
  console.error(`release validation failed:\n${failures.map((item) => `- ${item}`).join("\n")}`);
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, version, distFiles, cards: cardTypes.length }));

function expect(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}
