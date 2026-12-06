// Optional: fills the database with sample owners, stores, users and ratings
// so every screen has something to show. Safe to run twice.
// Usage: npm run db:seed   (after npm run db:init)
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

const PASSWORD = 'Demo@1234';

const owners = [
  ['Meera Kulkarni Store Owner', 'meera.owner@example.com', 'Shivajinagar, Pune'],
  ['Rohan Deshpande Store Owner', 'rohan.owner@example.com', 'Kothrud, Pune'],
  ['Ananya Iyer Bookshop Owner', 'ananya.owner@example.com', 'Camp, Pune'],
];
const stores = [
  ['Kulkarni Fresh Produce Market', 'hello@kulkarnifresh.example', 'FC Road, Shivajinagar, Pune 411005', 0],
  ['Deshpande Electronics Gallery', 'sales@deshpande.example', 'Karve Road, Kothrud, Pune 411038', 1],
  ['Iyer Books and Stationery House', 'books@iyer.example', 'MG Road, Camp, Pune 411001', 2],
  ['Riverside Bakery and Coffee Co', 'orders@riverside.example', 'Aundh Road, Pune 411007', null],
];
const users = [
  ['Priya Sharma Regular Customer', 'priya@example.com', 'Baner, Pune'],
  ['Arjun Patil Weekend Shopper', 'arjun@example.com', 'Wakad, Pune'],
  ['Neha Joshi Frequent Reviewer', 'neha@example.com', 'Hadapsar, Pune'],
];
// [userIndex, storeIndex, rating]
const ratings = [
  [0, 0, 5], [1, 0, 4], [2, 0, 4],
  [0, 1, 3], [2, 1, 2],
  [1, 2, 5], [2, 2, 5],
];

async function upsertUser(client, [name, email, address], role, hash) {
  const { rows } = await client.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (LOWER(email)) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [name, email, hash, address, role]
  );
  return rows[0].id;
}

async function main() {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ownerIds = [];
    for (const o of owners) ownerIds.push(await upsertUser(client, o, 'OWNER', hash));
    const userIds = [];
    for (const u of users) userIds.push(await upsertUser(client, u, 'USER', hash));

    const storeIds = [];
    for (const [name, email, address, ownerIdx] of stores) {
      const { rows } = await client.query(
        `INSERT INTO stores (name, email, address, owner_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (LOWER(email)) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [name, email, address, ownerIdx === null ? null : ownerIds[ownerIdx]]
      );
      storeIds.push(rows[0].id);
    }
    for (const [u, s, r] of ratings) {
      await client.query(
        `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating`,
        [userIds[u], storeIds[s], r]
      );
    }
    await client.query('COMMIT');
    console.log(`Demo data ready. Every demo account uses the password ${PASSWORD}`);
    console.log('  Owners:', owners.map((o) => o[1]).join(', '));
    console.log('  Users: ', users.map((u) => u[1]).join(', '));
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
