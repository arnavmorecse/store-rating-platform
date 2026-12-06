import pg from 'pg';
import { env } from './env.js';

// A pool reuses a handful of open connections instead of opening one per request.
export const pool = new pg.Pool({ connectionString: env.databaseUrl });

export const query = (text, params) => pool.query(text, params);
