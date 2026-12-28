import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execute } from "./record.mjs";
test("durable runs, invalid changes and restart", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "fixture-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "test.sqlite");
  const run = (c, i) => execute(file, c, i);
  const f = JSON.parse(readFileSync("fixture.json"));
  assert.equal(run("investigate", f).signals.length, 2);
  assert.equal(run("investigate", { ...f, window: 2 }).signals.length, 1);
  assert.throws(() => run("investigate", { ...f, window: 0 }));
  assert.equal(run("show", 1).result.signals.length, 2);

  assert.equal(run("history").length, 2);
  assert.deepEqual(run("show", 1).input, f);
  assert.throws(() => run("show", 999));
});
