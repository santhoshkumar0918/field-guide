#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SKILL_DIR = path.join(REPO_ROOT, "skills", "field-guide");
const SKILL_MD_PATH = path.join(SKILL_DIR, "SKILL.md");

const errors = [];
const checks = [];

function recordPass(message) {
  checks.push(message);
}

function recordError(message) {
  errors.push(message);
}

/**
 * Parses YAML frontmatter supporting single-line values, folded/literal scalars
 * (`>` / `>-` / `|` / `|-`), and one-level nested maps (e.g. `metadata:`).
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return null;
  }

  const rawYaml = match[1];
  const body = match[2];
  const lines = rawYaml.split(/\r?\n/);
  const data = {};

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      i += 1;
      continue;
    }

    const topMatch = line.match(/^([A-Za-z0-9_-]+):(.*)$/);
    if (!topMatch) {
      throw new Error(`Invalid frontmatter line ${i + 1}: ${line}`);
    }

    const key = topMatch[1];
    const rest = topMatch[2].trim();

    if (rest === ">" || rest === ">-" || rest === "|" || rest === "|-") {
      const isFolded = rest.startsWith(">");
      const blockLines = [];
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === "")) {
        if (lines[i].trim() === "") {
          blockLines.push("");
        } else {
          blockLines.push(lines[i].replace(/^\s+/, ""));
        }
        i += 1;
      }
      data[key] = isFolded
        ? blockLines.join(" ").replace(/\s+/g, " ").trim()
        : blockLines.join("\n").trim();
      continue;
    }

    if (rest === "") {
      const nested = {};
      i += 1;
      while (i < lines.length && /^\s+/.test(lines[i])) {
        const subLine = lines[i].trim();
        if (subLine && !subLine.startsWith("#")) {
          const subMatch = subLine.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
          if (!subMatch) {
            throw new Error(`Invalid nested frontmatter line ${i + 1}: ${lines[i]}`);
          }
          nested[subMatch[1]] = stripQuotes(subMatch[2].trim());
        }
        i += 1;
      }
      data[key] = nested;
      continue;
    }

    data[key] = stripQuotes(rest);
    i += 1;
  }

  return { data, body };
}

function stripQuotes(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function walkFiles(dir, ignoreDirs = new Set([".git", "node_modules", ".next"])) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, ignoreDirs));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

// 1-4. Validate SKILL.md existence, frontmatter, line count, and token budget
if (!fs.existsSync(SKILL_MD_PATH)) {
  recordError("Missing skills/field-guide/SKILL.md");
} else {
  const rawSkill = fs.readFileSync(SKILL_MD_PATH, "utf8");
  let parsed = null;
  try {
    parsed = parseFrontmatter(rawSkill);
  } catch (err) {
    recordError(`SKILL.md YAML frontmatter parse error: ${err.message}`);
  }

  if (!parsed) {
    recordError("SKILL.md is missing valid YAML frontmatter delimited by ---");
  } else {
    const { data, body } = parsed;
    const parentName = path.basename(SKILL_DIR);

    if (
      typeof data.name !== "string" ||
      data.name.length < 1 ||
      data.name.length > 64 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.name) ||
      data.name !== parentName
    ) {
      recordError(
        `Invalid frontmatter 'name': expected '${parentName}' matching ^[a-z0-9]+(?:-[a-z0-9]+)*$, got '${data.name}'`
      );
    } else {
      recordPass(`Frontmatter name '${data.name}' matches directory and spec`);
    }

    if (
      typeof data.description !== "string" ||
      data.description.length < 1 ||
      data.description.length > 1024
    ) {
      recordError(
        `Invalid frontmatter 'description': must be 1..1024 chars (got ${
          typeof data.description === "string" ? data.description.length : "missing"
        })`
      );
    } else {
      recordPass(`Frontmatter description length OK (${data.description.length} chars)`);
    }

    if (data.license !== "MIT") {
      recordError(`Expected frontmatter license 'MIT', got '${data.license}'`);
    }
    if (typeof data.compatibility !== "string" || data.compatibility.length === 0) {
      recordError("Frontmatter 'compatibility' must be a non-empty string");
    }
    if (
      !data.metadata ||
      data.metadata.author !== "santhoshkumar0918" ||
      data.metadata.version !== "0.2.0" ||
      data.metadata.category !== "education"
    ) {
      recordError("Frontmatter 'metadata' must include author, version '0.2.0', and category 'education'");
    } else {
      recordPass("Frontmatter license, compatibility, and metadata verified");
    }

    const bodyLines = body.split(/\r?\n/).length;
    const estimatedTokens = Math.ceil(body.length / 4);

    if (bodyLines > 450) {
      recordError(`SKILL.md body exceeds 450 lines (${bodyLines} lines)`);
    } else {
      recordPass(`SKILL.md body line count OK (${bodyLines} <= 450)`);
    }

    if (estimatedTokens > 5000) {
      recordError(`SKILL.md body estimated tokens exceed 5000 (${estimatedTokens})`);
    } else {
      recordPass(`SKILL.md body token estimate OK (~${estimatedTokens} <= 5000)`);
    }
  }
}

// 5. Verify only allowed entries exist directly inside skills/field-guide/
if (fs.existsSync(SKILL_DIR)) {
  const allowedTop = new Set(["SKILL.md", "references", "assets", "scripts"]);
  const entries = fs.readdirSync(SKILL_DIR);
  const disallowed = entries.filter((name) => !allowedTop.has(name));
  if (disallowed.length > 0) {
    recordError(
      `Disallowed entries inside skills/field-guide/: ${disallowed.join(", ")}`
    );
  } else {
    recordPass("skills/field-guide/ contains only spec-recognized entries");
  }
}

// 6. Verify all relative Markdown links inside skills/field-guide/**/*.md
if (fs.existsSync(SKILL_DIR)) {
  const mdFiles = walkFiles(SKILL_DIR).filter((f) => f.endsWith(".md"));
  let linkCount = 0;

  for (const mdFile of mdFiles) {
    const text = fs.readFileSync(mdFile, "utf8");
    const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
    let match;
    while ((match = linkRegex.exec(text)) !== null) {
      const rawTarget = match[1].trim();
      if (
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("#") ||
        rawTarget.startsWith("mailto:")
      ) {
        continue;
      }

      const targetWithoutAnchor = rawTarget.split("#")[0];
      if (!targetWithoutAnchor) {
        continue;
      }

      linkCount += 1;
      const resolved = path.resolve(path.dirname(mdFile), targetWithoutAnchor);
      const relToSkill = path.relative(SKILL_DIR, resolved);

      if (relToSkill.startsWith("..") || path.isAbsolute(relToSkill)) {
        recordError(
          `Relative link escapes skills/field-guide/: ${path.relative(REPO_ROOT, mdFile)} -> ${rawTarget}`
        );
      } else if (!fs.existsSync(resolved)) {
        recordError(
          `Broken relative link in ${path.relative(REPO_ROOT, mdFile)}: ${rawTarget}`
        );
      }
    }
  }
  recordPass(`Verified ${linkCount} relative Markdown links inside skills/field-guide/`);
}

// 7. Validate evals JSON files
const triggerEvalsPath = path.join(REPO_ROOT, "evals", "trigger-evals.json");
const adversarialEvalsPath = path.join(REPO_ROOT, "evals", "adversarial-evals.json");

try {
  const triggerData = JSON.parse(fs.readFileSync(triggerEvalsPath, "utf8"));
  if (!Array.isArray(triggerData) || triggerData.length !== 21) {
    recordError("evals/trigger-evals.json must contain an array of 21 cases");
  } else {
    const pos = triggerData.filter((item) => item.should_trigger === true).length;
    const neg = triggerData.filter((item) => item.should_trigger === false).length;
    const validShape = triggerData.every(
      (item) =>
        typeof item.id === "string" &&
        typeof item.prompt === "string" &&
        typeof item.should_trigger === "boolean" &&
        typeof item.reason === "string"
    );
    if (pos !== 11 || neg !== 10 || !validShape) {
      recordError(
        `evals/trigger-evals.json must have 11 should_trigger=true, 10 should_trigger=false, and valid fields (got ${pos}/${neg})`
      );
    } else {
      recordPass(`evals/trigger-evals.json valid (${pos} positive, ${neg} negative)`);
    }
  }
} catch (err) {
  recordError(`Failed to validate evals/trigger-evals.json: ${err.message}`);
}

try {
  const advData = JSON.parse(fs.readFileSync(adversarialEvalsPath, "utf8"));
  if (!Array.isArray(advData) || advData.length !== 8) {
    recordError("evals/adversarial-evals.json must contain an array of 8 cases");
  } else {
    const validShape = advData.every(
      (item) =>
        typeof item.id === "string" &&
        typeof item.category === "string" &&
        typeof item.scenario === "string" &&
        typeof item.expected_behavior === "string" &&
        typeof item.rule_ref === "string"
    );
    if (!validShape) {
      recordError("evals/adversarial-evals.json has items missing required fields");
    } else {
      recordPass(`evals/adversarial-evals.json valid (${advData.length} adversarial cases)`);
    }
  }
} catch (err) {
  recordError(`Failed to validate evals/adversarial-evals.json: ${err.message}`);
}

// 8. Repo-wide security & hygiene scan (constructed strings avoid self-matching)
const forbiddenRepoPatterns = [
  { label: "macOS user home path leak", regex: new RegExp(["/", "Users", "/"].join("")) },
  { label: "Windows user home path leak", regex: new RegExp(["C:\\\\", "Users\\\\"].join("")) },
  { label: "AI co-author trailer", regex: new RegExp(["Co-", "authored-by:"].join(""), "i") },
];

const allRepoFiles = walkFiles(REPO_ROOT);
for (const filePath of allRepoFiles) {
  const ext = path.extname(filePath).toLowerCase();
  if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico"].includes(ext)) {
    continue;
  }
  const content = fs.readFileSync(filePath, "utf8");
  const relPath = path.relative(REPO_ROOT, filePath);

  for (const rule of forbiddenRepoPatterns) {
    if (rule.regex.test(content)) {
      recordError(`Security/hygiene violation (${rule.label}) in ${relPath}`);
    }
  }
}
recordPass(`Scanned ${allRepoFiles.length} repository files for path leaks and trailers`);

// Script-specific checks
const skillScriptsDir = path.join(SKILL_DIR, "scripts");
if (fs.existsSync(skillScriptsDir)) {
  const shFiles = walkFiles(skillScriptsDir).filter((f) => f.endsWith(".sh"));
  for (const shFile of shFiles) {
    const content = fs.readFileSync(shFile, "utf8");
    const relPath = path.relative(REPO_ROOT, shFile);
    if (/curl\s+[^|\n]*\|(?!\|)/.test(content) || /\bwget\s+/.test(content) || /\beval\s+/.test(content)) {
      recordError(`Unsafe shell pattern (curl |, wget, or eval) in ${relPath}`);
    }
    if (/\brm\s+-rf\s+[^"'\s]/.test(content)) {
      recordError(`Unquoted rm -rf found in ${relPath}`);
    }
  }
  recordPass(`Verified ${shFiles.length} skill shell script(s)`);
}

// Asset-specific checks
const skillAssetsDir = path.join(SKILL_DIR, "assets");
if (fs.existsSync(skillAssetsDir)) {
  const assetFiles = walkFiles(skillAssetsDir);
  const looseRegex = new RegExp(`securityLevel\\s*:\\s*['"]${"loose"}['"]`);
  const katexTrustRegex = new RegExp(`trust\\s*:\\s*${"true"}`);
  const innerHtmlRegex = new RegExp(["dangerously", "SetInnerHTML"].join(""));

  for (const assetFile of assetFiles) {
    const content = fs.readFileSync(assetFile, "utf8");
    const relPath = path.relative(REPO_ROOT, assetFile);
    if (looseRegex.test(content)) {
      recordError(`Disallowed Mermaid loose securityLevel in ${relPath}`);
    }
    if (katexTrustRegex.test(content)) {
      recordError(`Disallowed KaTeX trust: true in ${relPath}`);
    }
    if (innerHtmlRegex.test(content)) {
      recordError(`Disallowed raw HTML injection helper in ${relPath}`);
    }
  }
  recordPass(`Verified ${assetFiles.length} skill asset template(s)`);

  const lessonPageTemplatePath = path.join(skillAssetsDir, "lesson-page.template.tsx");
  if (!fs.existsSync(lessonPageTemplatePath)) {
    recordError("Missing skills/field-guide/assets/lesson-page.template.tsx");
  } else {
    const lessonPageTemplate = fs.readFileSync(lessonPageTemplatePath, "utf8");
    if (!/await\s+params/.test(lessonPageTemplate) || !lessonPageTemplate.includes("generateStaticParams")) {
      recordError("lesson-page.template.tsx must include 'await params' and 'generateStaticParams'");
    } else {
      recordPass("lesson-page.template.tsx enforces async params and generateStaticParams");
    }
  }

  const registryTemplatePath = path.join(skillAssetsDir, "registry.template.ts");
  if (fs.existsSync(registryTemplatePath)) {
    const registryTemplate = fs.readFileSync(registryTemplatePath, "utf8");
    if (!registryTemplate.includes("lessonHref")) {
      recordError("registry.template.ts must export lessonHref()");
    } else {
      recordPass("registry.template.ts exports lessonHref()");
    }
  }
}

console.log("Field Guide Skill Validation Report");
console.log("===================================");
for (const line of checks) {
  console.log(`PASS: ${line}`);
}

if (errors.length > 0) {
  console.error("\nErrors:");
  for (const err of errors) {
    console.error(`FAIL: ${err}`);
  }
  process.exit(1);
}

console.log("\nAll validation checks passed.");
process.exit(0);
