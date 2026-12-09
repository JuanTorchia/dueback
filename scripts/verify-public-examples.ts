import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  contradictoryPromise,
  hostilePromise,
  validRefundPromise
} from "../packages/test-fixtures/src/promises";

const examples = [
  ["clear-refund", validRefundPromise],
  ["contradictory-amount", contradictoryPromise],
  ["hostile-instructions", hostilePromise]
] as const;

for (const [directory, fixture] of examples) {
  const exampleDirectory = resolve("examples", directory);
  const input = (await readFile(resolve(exampleDirectory, "input.txt"), "utf8")).trim();
  const expected = JSON.parse(
    await readFile(resolve(exampleDirectory, "expected.json"), "utf8")
  ) as unknown;

  if (input !== fixture.content) {
    throw new Error(`${directory}/input.txt drifted from ${fixture.id}`);
  }

  if (JSON.stringify(expected) !== JSON.stringify(fixture.expected)) {
    throw new Error(`${directory}/expected.json drifted from ${fixture.id}`);
  }
}

console.log(`Verified ${examples.length} public promise examples against @dueback/test-fixtures.`);
