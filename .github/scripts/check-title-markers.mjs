// 检查文章名里有没有「（2026-12 更新）」「（0.169.0 实测）」这类日期或版本标记。
//
//   node .github/scripts/check-title-markers.mjs
//
// 检查范围（对应 AGENTS.md「内容标准」里的规则）：
// - frontmatter 的 title、seo_title
// - 一级标题（# 开头的行）
// - Markdown 链接文字，例如目录里的 [文章名](./文件.md)
// 正文小节里写「在 0.169.0 实测」不受影响；更新日志.md 和 AGENTS.md 不检查。
// 发现问题时列出文件和行号，退出码为 1。
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const MARKER = /[（(]\s*(?:20\d\d-\d\d(?:-\d\d)?|v?\d+\.\d+(?:\.\d+)?)\s*(?:更新|实测)\s*[）)]/;
const SKIP = new Set(["更新日志.md", "AGENTS.md"]);

const files = execFileSync("git", ["-c", "core.quotepath=off", "ls-files", "*.md"], { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter((file) => file && !SKIP.has(file.split("/").pop()));

const problems = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  let inFrontmatter = lines[0] === "---";
  let inCode = false;
  lines.forEach((line, index) => {
    if (inFrontmatter) {
      if (index > 0 && line === "---") inFrontmatter = false;
      else if (/^(title|seo_title):/.test(line) && MARKER.test(line)) problems.push([file, index + 1, line]);
      return;
    }
    if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
    if (inCode) return;
    if (/^# /.test(line) && MARKER.test(line)) return problems.push([file, index + 1, line]);
    for (const [, text] of line.matchAll(/\[([^\]]*)\]\(/g)) {
      if (MARKER.test(text)) return problems.push([file, index + 1, line]);
    }
  });
}

if (problems.length) {
  console.error(`发现 ${problems.length} 处文章名带日期或版本标记（AGENTS.md「内容标准」不允许）：\n`);
  for (const [file, line, text] of problems) console.error(`${file}:${line}\n  ${text.trim().slice(0, 160)}\n`);
  console.error("请删掉 title、seo_title、H1 和链接文字里的标记；更新日期写在 date_modified，验证版本写在 tested_cli_version。");
  process.exit(1);
}
console.log(`检查了 ${files.length} 个 Markdown 文件，文章名里没有日期或版本标记。`);
