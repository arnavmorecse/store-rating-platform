// Creates the tables and a first admin account.
// Usage: npm run db:init
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';

async function main() {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
  console.log('Schema applied.');

  const { name, email, password, address } = env.seedAdmin;
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, LOWER($2), $3, $4, 'ADMIN')
     ON CONFLICT (LOWER(email)) DO NOTHING
     RETURNING id`,
    [name, email, hash, address]
  );
  console.log(
    result.rowCount
      ? `Admin created: ${email}`
      : `Admin ${email} already exists, left unchanged.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
