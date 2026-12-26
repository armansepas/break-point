import init from "bp-sqlite/dist/sql-wasm-inline.js";
const SQL = await init();
export function run(source, input) {
  const db = new SQL.Database();
  try {
    db.run(input);
    if (!/^\s*(select|with)\b/i.test(source))
      throw Error("Write a SELECT or WITH query.");
    const rows = [];
    const stmt = db.prepare(source);
    try {
      while (stmt.step()) {
        if (rows.length >= 100) throw Error("Too many rows. Check your join.");
        rows.push(stmt.get());
      }
    } finally {
      stmt.free();
    }
    return rows;
  } finally {
    db.close();
  }
}
