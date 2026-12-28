import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analyze } from "./engine.mjs";

export function execute(file, command, input) {
  const db = new DatabaseSync(file);
  try {
    db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, action TEXT NOT NULL, input TEXT NOT NULL, result TEXT NOT NULL);
 BEGIN IMMEDIATE;`);
    const latest = db
      .prepare("SELECT * FROM history ORDER BY id DESC LIMIT 1")
      .get();
    if (command === "history")
      return db
        .prepare(
          "SELECT id,created,action FROM history ORDER BY id DESC LIMIT 100",
        )
        .all();
    if (command === "show") {
      const row = db
        .prepare("SELECT * FROM history WHERE id=?")
        .get(Number(input));
      if (!row) throw Error("Unknown run");
      return {
        ...row,
        input: JSON.parse(row.input),
        result: JSON.parse(row.result),
      };
    }
    const save = (result) => {
      const r = db
        .prepare("INSERT INTO history(action,input,result) VALUES (?,?,?)")
        .run(command, JSON.stringify(input ?? null), JSON.stringify(result));
      db.exec("COMMIT");
      return { id: r.lastInsertRowid, ...result };
    };
    if (command !== "investigate")
      throw Error("Use investigate with a JSON event stream");
    const result = analyze(input);
    return save({
      ...result,
      service: input.service,
      window: input.window ?? 10,
    });
  } finally {
    if (db.isTransaction) db.exec("ROLLBACK");
    db.close();
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [, , command, arg] = process.argv;
  try {
    const input =
      command === "show"
        ? arg
        : arg
          ? JSON.parse(readFileSync(arg, "utf8"))
          : null;
    const result = execute(
      process.env.RUN_DB || "incident-atlas.sqlite",
      command,
      input,
    );
    console.log(JSON.stringify(result, null, 2));
    if (result.decision === "Block") process.exitCode = 2;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
