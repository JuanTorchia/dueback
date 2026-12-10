import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkLinks } from "./check-doc-links.mjs";

test("checks links and nested images, not code, anchors, or external URLs", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dueback-doc-links-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "docs"));
  await writeFile(join(root, "asset name.png"), "");
  await writeFile(join(root, "README.md"), "# Home");
  await writeFile(
    join(root, "docs", "page.md"),
    [
      "[![badge](../asset%20name.png)](../README.md#home)",
      "[missing][ref]",
      "",
      "[ref]: ./absent.md?x=1",
      "",
      "[anchor](#home)",
      "[external](https://bulbasour-503317.web.app)",
      "`[code](no.md)`",
      "```md",
      "[fenced](ignored.md)",
      "```"
    ].join("\n")
  );
  const result = await checkLinks(root, ["docs/page.md"], {
    request: () => assert.fail("offline checks cannot make requests")
  });
  assert.deepEqual(result, {
    broken: ["docs/page.md: ./absent.md?x=1 (path does not exist)"],
    checkedPaths: 3,
    checkedExternal: 0
  });
});

test("external mode probes only explicit URLs and never follows redirects", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dueback-doc-links-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const video = "https://youtu.be/Du5XadyAt1A";
  await writeFile(join(root, "README.md"), `<${video}>\n<https://example.org/private>\n<${video}>`);
  const calls = [];
  const result = await checkLinks(root, ["README.md"], {
    checkExternal: true,
    request: async (url, options) => {
      calls.push(url);
      assert.equal(options.method, "HEAD");
      assert.equal(options.redirect, "manual");
      assert.equal(options.credentials, "omit");
      return { status: 404 };
    }
  });
  assert.deepEqual(calls, [video]);
  assert.deepEqual(result.broken, [`README.md: ${video} (HTTP 404)`]);
});

test("a relative target outside the checkout is reported, even if it exists", async (t) => {
  const parent = await mkdtemp(join(tmpdir(), "dueback-doc-links-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const root = join(parent, "repo");
  await mkdir(root);
  await writeFile(join(parent, "outside.md"), "");
  await writeFile(join(root, "README.md"), "[outside](../outside.md)");
  const result = await checkLinks(root, ["README.md"]);
  assert.deepEqual(result.broken, ["README.md: ../outside.md (target is outside the repository)"]);
});
