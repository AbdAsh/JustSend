import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

const dbPath = process.env.DB_FILE_PATH ?? "./data/justsend.db";

// Ensure the directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Module-level singleton to survive hot reloads in dev
const globalForDb = globalThis as unknown as {
    _sqlite: Database.Database | undefined;
};

if (!globalForDb._sqlite) {
    globalForDb._sqlite = new Database(dbPath);
    globalForDb._sqlite.pragma("journal_mode = WAL");
}

const sqlite = globalForDb._sqlite;

export const db = drizzle(sqlite, { schema });
export { sqlite };
