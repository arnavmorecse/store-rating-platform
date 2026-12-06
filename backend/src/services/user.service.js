import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import { buildFilters, buildOrderBy } from '../utils/queryBuilder.js';

const SALT_ROUNDS = 10;
// Compared against when an email isn't registered, so a wrong email takes as
// long as a wrong password and response time doesn't reveal who has an account.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', SALT_ROUNDS);
const PUBLIC_COLUMNS = 'id, name, email, address, role, created_at AS "createdAt"';

export async function createUser({ name, email, password, address, role = 'USER' }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, address, role]
  );
  return rows[0];
}

// Returns the user without the hash, or null if the email/password pair is wrong.
export async function verifyCredentials(email, password) {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  const user = rows[0];
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) return null;
  delete user.password_hash;
  return user;
}

export async function findUserById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] || null;
}

export async function changePassword(userId, currentPassword, newPassword) {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
  if (!rows[0]) throw new HttpError(404, 'User not found');

  const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!ok) {
    throw new HttpError(400, 'Current password is incorrect', {
      currentPassword: 'Current password is incorrect',
    });
  }
  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);
}

// ---------- Admin views ----------

const USER_FILTERS = {
  name: { column: 'name' },
  email: { column: 'email' },
  address: { column: 'address' },
  role: { column: 'role', exact: true },
};
const USER_SORT = {
  name: 'name',
  email: 'email',
  address: 'address',
  role: 'role',
  createdAt: 'created_at',
};

export async function listUsers({ sortBy, order, ...filters }) {
  const { where, params } = buildFilters(filters, USER_FILTERS);
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ${where}
     ${buildOrderBy(sortBy, order, USER_SORT, 'name')}`,
    params
  );
  return rows;
}

// Full user details; store owners also get their store and its average rating.
export async function getUserDetails(id) {
  const user = await findUserById(id);
  if (!user) throw new HttpError(404, 'User not found');

  if (user.role === 'OWNER') {
    const { rows } = await query(
      `SELECT s.id, s.name,
              ROUND(AVG(r.rating), 2)::float AS rating,
              COUNT(r.id)::int               AS "ratingCount"
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [id]
    );
    user.store = rows[0] || null;
    user.rating = rows[0]?.rating ?? null;
  }
  return user;
}

export async function getDashboardStats() {
  const { rows } = await query(
    `SELECT (SELECT COUNT(*) FROM users)::int   AS "totalUsers",
            (SELECT COUNT(*) FROM stores)::int  AS "totalStores",
            (SELECT COUNT(*) FROM ratings)::int AS "totalRatings"`
  );
  return rows[0];
}

// Owners who don't manage a store yet: used to fill the "Owner" dropdown.
export async function listAvailableOwners() {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email
     FROM users u
     LEFT JOIN stores s ON s.owner_id = u.id
     WHERE u.role = 'OWNER' AND s.id IS NULL
     ORDER BY u.name`
  );
  return rows;
}
