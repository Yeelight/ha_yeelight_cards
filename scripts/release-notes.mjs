#!/usr/bin/env node
// 从 CHANGELOG.md 抽取当前版本的英文 + 中文发布说明写入 GitHub Release；
// 带 --tag 时校验标签与 package.json 版本一致，避免把 v0.1.0 标签发成别的版本。
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { bilingualParts, releaseSection } from "./lib/changelog.mjs";

const root = resolve(import.meta.dirname, "..");
const args = new Map();
for (let index = 2; index < process.argv.length; index += 2) {
  args.set(process.argv[index].replace(/^--/, ""), process.argv[index + 1]);
}
const tag = args.get("tag") ?? null;
const out = args.get("out") ?? "dist/release-notes.md";
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const section = releaseSection(readFileSync(join(root, "CHANGELOG.md"), "utf8"), version);
const bundlePath = join(root, "dist", "ha_yeelight_cards.js");

if (tag !== null && tag !== `v${version}`) {
  fail(`release tag ${tag} does not match package.json version ${version}.`);
}
if (!section) {
  fail(`CHANGELOG.md has no '## ${version}' section.`);
}
if (!bilingualParts(section ?? "")) {
  fail(`CHANGELOG.md '## ${version}' section must carry '### English' and '### 中文' subsections.`);
}
if (!existsSync(bundlePath)) {
  fail("dist/ha_yeelight_cards.js is missing: run npm run build first.");
}

const bundle = readFileSync(bundlePath);
const sha256 = createHash("sha256").update(bundle).digest("hex");
const notes = [
  section,
  "",
  "### Release asset / 发布产物",
  "",
  `- \`dist/ha_yeelight_cards.js\` — ${bundle.length} bytes`,
  `- SHA-256: \`${sha256}\``,
  "",
  "HACS downloads this file from the release; manual installs can verify the checksum.  ",
  "HACS 从该 Release 下载此文件；手动安装可核对校验和。"
].join("\n");
const outPath = join(root, out);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${notes}\n`);
console.log(JSON.stringify({ ok: true, version, tag, out, bytes: bundle.length, sha256 }));

function fail(message) {
  console.error(`release notes failed: ${message}`);
  process.exit(1);
}
