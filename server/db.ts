import { Pool } from 'pg';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzleSqlite } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from "@shared/schema";
import * as schemaSqlite from "@shared/schema-sqlite";

// Try to use PostgreSQL first, fall back to SQLite for local development
const DATABASE_URL = process.env.DATABASE_URL;
const USE_SQLITE = !DATABASE_URL || DATABASE_URL.includes('localhost') || process.env.USE_SQLITE === 'true';

let db: any;
let pool: any;

if (USE_SQLITE) {
  console.log('Using SQLite database for local development');
  const sqlite = new Database('mediconnect.db');
  sqlite.pragma('journal_mode = WAL');
  db = drizzleSqlite(sqlite, { schema: schemaSqlite });
  pool = {
    query: () => Promise.reject(new Error('Direct pool queries not supported in SQLite mode')),
    end: () => Promise.resolve()
  };
} else {
  console.log('Using PostgreSQL database');
  pool = new Pool({ 
    connectionString: DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    },
    connectionTimeoutMillis: 5000,
  });
  
  db = drizzlePg(pool, { schema });
}

export { db, pool };
