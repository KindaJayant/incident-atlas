import test from "node:test";
import assert from "node:assert/strict";
import { sample, analyze } from "./engine.mjs";
const run = (events = sample, window = 10) =>
  analyze({ events, service: "checkout", window });
test("order, service and phases", () => {
  const r = run([...sample].reverse());
  assert.deepEqual(
    r.signals.map((x) => x.lead),
    [3, 1],
  );
  assert.deepEqual(
    r.phases.map((x) => x.slice(1)),
    [
      [0, 2],
      [2, 3],
      [0, 2],
    ],
  );
});
test("no attribution to unrelated deployments", () =>
  assert.equal(run(sample, 2).signals.length, 1));
test("no rollback is not recovery", () =>
  assert.equal(run(sample.slice(0, 11)).phases[2][2], 0));
test("no errors and invalid timestamp", () => {
  assert.deepEqual(run([]).signals, []);
  assert.throws(() => run([["25:00", "checkout", "db", "test"]]));
});
import handler from "./api/incident-atlas.mjs";
import { readFileSync } from "node:fs";
test("HTTP fixture and method handling", () => {
  const body = JSON.parse(readFileSync("fixture.json"));
  const res = {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(obj) {
      return obj;
    },
  };
  assert.deepEqual(handler({ method: "POST", body }, res), analyze(body));
  assert.equal(res.code, 200);
  handler({ method: "GET" }, res);
  assert.equal(res.code, 405);
  handler({ method: "POST", body: {} }, res);
  assert.equal(res.code, 400);
});
