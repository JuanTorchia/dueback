import { readFile, realpath } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import MarkdownIt from "markdown-it";

const root = resolve(import.meta.dirname, "..");
const entryPoints = [
  "README.md",
  "examples/README.md",
  "docs/submission/demo-script.md",
  "docs/submission/submission-release-checklist.md",
  "docs/evaluation/results.md",
  "docs/evaluation/reproducibility.md",
  "docs/evaluation/credential-free-demo.md"
];
const publicEvidence = new Set([
  "https://bulbasour-503317.web.app",
  "https://youtu.be/Du5XadyAt1A"
]);
const markdown = new MarkdownIt();

function* linkTargets(tokens) {
  for (const token of tokens) {
    const target =
      token.type === "link_open"
        ? token.attrGet("href")
        : token.type === "image"
          ? token.attrGet("src")
          : null;
    if (target) yield target;
    if (token.children) yield* linkTargets(token.children);
  }
}

function isInside(rootDir, path) {
  const rel = relative(rootDir, path);
  return !isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`);
}

export async function checkLinks(rootDir, files, { checkExternal = false, request = fetch } = {}) {
  const top = await realpath(rootDir);
  const broken = [];
  const external = new Map();
  let checkedPaths = 0;
  for (const file of files) {
    const document = await readFile(resolve(top, file), "utf8");
    for (const target of new Set(linkTargets(markdown.parse(document, {})))) {
      if (target.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(target)) {
        if (checkExternal && publicEvidence.has(target) && !external.has(target)) {
          external.set(target, file);
        }
        continue;
      }
      const pathname = target.split(/[?#]/, 1)[0];
      if (!pathname) continue;
      checkedPaths += 1;
      try {
        const path = pathname.startsWith("/")
          ? resolve(top, `.${decodeURIComponent(pathname)}`)
          : resolve(top, dirname(file), decodeURIComponent(pathname));
        if (!isInside(top, path) || !isInside(top, await realpath(path))) {
          throw new Error("target is outside the repository");
        }
      } catch (error) {
        const detail = error.code === "ENOENT" ? "path does not exist" : error.message;
        broken.push(`${file}: ${target} (${detail})`);
      }
    }
  }

  for (const [target, file] of external) {
    try {
      const response = await request(target, {
        method: "HEAD",
        redirect: "manual",
        credentials: "omit",
        signal: AbortSignal.timeout(5000)
      });
      if (response.status < 200 || response.status >= 400) {
        broken.push(`${file}: ${target} (HTTP ${response.status})`);
      }
    } catch (error) {
      broken.push(`${file}: ${target} (${error.message})`);
    }
  }
  return { broken, checkedPaths, checkedExternal: external.size };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { broken, checkedPaths, checkedExternal } = await checkLinks(root, entryPoints, {
    checkExternal: process.argv.includes("--external")
  });
  for (const failure of broken) console.error(failure);
  if (broken.length) process.exitCode = 1;
  else console.log(`Checked ${checkedPaths} local paths and ${checkedExternal} public URLs.`);
}
