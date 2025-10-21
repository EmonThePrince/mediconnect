import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from "../shared/schema-sqlite";

// Use SQLite for local development
const sqlite = new Database('mediconnect.db');
export const db = drizzle(sqlite, { schema });

// For compatibility with the rest of the code
export const pool = {
  query: () => Promise.reject(new Error('Direct pool queries not supported in SQLite mode'))
};
