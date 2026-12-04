---
slug: node-sqlite
title: "Built-in SQLite with node:sqlite"
topic: data-and-crypto
kind: task
summary: "Store relational data directly in Node.js using node:sqlite DatabaseSync and safe parameterized SQL statements."
goal: "Create tables, insert rows, and query records safely with parameterized queries using built-in node:sqlite."
requires: [express-routers-and-errors]
aliases: []
api: ["DatabaseSync", "db.prepare()", "stmt.run()"]
tags: [sqlite, database, sql, persistence]
related: [express-routers-and-errors, node-crypto, project-cafe-express-api]
---
## Why you need it

> **Key idea:** **`node:sqlite`** gives Node.js 24 a fast, zero-dependency relational database right in the standard library.

In Chapter 4, Corner Café saved orders in a flat `.jsonl` text file, and in Chapter 11 our Express routes held orders only in an in-memory array that disappears when the server restarts.

Now you can store structured relational tables, filter orders with SQL, and ship a single-file database (`cafe.db`) without compiling native C++ add-ons or running a separate database server.

> **SQLite:** a serverless, single-file relational SQL database engine embedded directly inside your application process.

## Creating tables and querying with `DatabaseSync`

> **Key idea:** Open a database with **`new DatabaseSync(path)`** (requires the `node:` prefix), then prepare SQL statements with `?` placeholders.

```javascript
// sqlite-demo.js
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drink TEXT NOT NULL,
    qty INTEGER NOT NULL,
    total_cents INTEGER NOT NULL
  );
`);

const insert = db.prepare("INSERT INTO orders (drink, qty, total_cents) VALUES (?, ?, ?)");
const info = insert.run("Oat Latte", 2, 950);
console.log("inserted id:", info.lastInsertRowid);

const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(info.lastInsertRowid);
console.log("fetched row:", row);
db.close();
```

**Result:**

```text
inserted id: 1
fetched row: [Object: null prototype] {
  id: 1,
  drink: 'Oat Latte',
  qty: 2,
  total_cents: 950
}
```

Pass `":memory:"` for fast throwaway test databases, or a file path like `"cafe.db"` for persistent storage on disk. Notice `node:sqlite` requires the `node:` prefix (`import ... from "sqlite"` fails) and is synchronous by design—ideal for quick local queries without C++ addon build steps.

| Method | Purpose | Returns |
|---|---|---|
| `db.exec(sql)` | Run schema DDL (`CREATE TABLE`) | `undefined` |
| `stmt.run(...params)` | Execute `INSERT`, `UPDATE`, or `DELETE` | `{ changes, lastInsertRowid }` |
| `stmt.get(...params)` | Fetch a single row | Row object or `undefined` |
| `stmt.all(...params)` | Fetch every matching row | Array of row objects |

## Preventing SQL injection with `?` placeholders

> **You might think:** Building SQL strings with template literals like `` `WHERE drink = '${drink}'` `` is safe if you check the input first.
>
> **Actually:** String interpolation opens your app to **SQL injection**—always pass user values as parameters to `db.prepare("... WHERE drink = ?").all(drink)`.

Parameterized statements keep SQL structure completely separate from user-supplied text, even when a drink name contains quotes or SQL keywords.

## Try it

Run `sqlite-demo.js` in your terminal and change `":memory:"` to `"cafe.db"` so you can inspect the saved row across two separate script runs:

```bash
node sqlite-demo.js
```

## Common mistakes

- **Importing `"sqlite"` without `"node:"`:** `node:sqlite` is only exposed under the `node:` scheme.
- **Interpolating user input into SQL strings:** never use `${req.body.drink}` inside SQL; always use `?` or named `:drink` placeholders.
- **Forgetting `db.close()` during shutdown:** closing the database cleanly ensures WAL/journal files flush to disk.

## Recap

- Import `{ DatabaseSync } from "node:sqlite"` for built-in, zero-dependency SQLite in Node.js 24.
- Use `db.exec()` for table creation and `db.prepare()` with `.run()`, `.get()`, and `.all()` for queries.
- Always pass untrusted inputs through `?` placeholders rather than string interpolation to prevent SQL injection.

**Next:** generate secure IDs, hash passwords, and verify webhook signatures with `node:crypto`.
