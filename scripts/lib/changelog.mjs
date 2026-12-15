// CHANGELOG 解析：按「## <version>」二级标题切分，发布门禁与 Release 说明抽取共用。
// 兼容「## 1.2.3」「## [1.2.3]」「## 1.2.3 - 2026-12-15」三种写法。
const HEADING = /^## \[?([^\]\s]+)\]?(?:\s+-\s+.*)?\s*$/;

export function parseChangelog(markdown) {
  const sections = new Map();
  let current = null;
  const lines = [];
  for (const line of markdown.split(/\r?\n/)) {
    const match = HEADING.exec(line);
    if (match) {
      if (current !== null) {
        sections.set(current, lines.join("\n").trim());
      }
      current = match[1];
      lines.length = 0;
      continue;
    }
    if (current !== null) {
      lines.push(line);
    }
  }
  if (current !== null) {
    sections.set(current, lines.join("\n").trim());
  }
  return sections;
}

export function releaseSection(markdown, version) {
  return parseChangelog(markdown).get(version) ?? null;
}

// 版本章节必须同时带英文与中文小节，GitHub Release 才能直接用整段做双语说明。
export function bilingualParts(section) {
  const parts = /^### English\s*$([\s\S]*?)^### 中文\s*$([\s\S]*)$/m.exec(section ?? "");
  if (!parts) {
    return null;
  }
  return { english: parts[1].trim(), chinese: parts[2].trim() };
}
