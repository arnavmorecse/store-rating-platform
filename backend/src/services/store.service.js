import { query } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import { buildFilters, buildOrderBy } from '../utils/queryBuilder.js';

// Average and count per store, computed once and joined onto the store list.
const RATING_AGG = `
  LEFT JOIN (
    SELECT store_id,
           ROUND(AVG(rating), 2)::float AS avg_rating,
           COUNT(*)::int                AS rating_count
    FROM ratings
    GROUP BY store_id
  ) agg ON agg.store_id = s.id`;

// ---------- Admin ----------

const ADMIN_FILTERS = {
  name: { column: 's.name' },
  email: { column: 's.email' },
  address: { column: 's.address' },
};
const ADMIN_SORT = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  rating: 'agg.avg_rating',
  createdAt: 's.created_at',
};

export async function listStoresForAdmin({ sortBy, order, ...filters }) {
  const { where, params } = buildFilters(filters, ADMIN_FILTERS);
  const { rows } = await query(
    `SELECT s.id, s.name, s.email, s.address,
            agg.avg_rating                  AS rating,
            COALESCE(agg.rating_count, 0)   AS "ratingCount",
            u.id AS "ownerId", u.name AS "ownerName"
     FROM stores s
     ${RATING_AGG}
     LEFT JOIN users u ON u.id = s.owner_id
     ${where}
     ${buildOrderBy(sortBy, order, ADMIN_SORT, 'name', 's.id')}`,
    params
  );
  return rows;
}

export async function createStore({ name, email, address, ownerId }) {
  if (ownerId) {
    const { rows } = await query(
      `SELECT u.role, s.id AS store_id
       FROM users u LEFT JOIN stores s ON s.owner_id = u.id
       WHERE u.id = $1`,
      [ownerId]
    );
    if (!rows[0]) {
      throw new HttpError(400, 'Owner not found', { ownerId: 'Owner not found' });
    }
    if (rows[0].role !== 'OWNER') {
      throw new HttpError(400, 'Selected user is not a store owner', {
        ownerId: 'Selected user is not a store owner',
      });
    }
    if (rows[0].store_id) {
      throw new HttpError(409, 'This owner already manages a store', {
        ownerId: 'This owner already manages a store',
      });
    }
  }
  const { rows } = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, address, owner_id AS "ownerId"`,
    [name, email, address, ownerId ?? null]
  );
  return rows[0];
}

// ---------- Normal user ----------

const USER_FILTERS = {
  name: { column: 's.name' },
  address: { column: 's.address' },
};
const USER_SORT = {
  name: 's.name',
  address: 's.address',
  rating: 'agg.avg_rating',
  myRating: 'mine.rating',
};

export async function listStoresForUser(userId, { sortBy, order, ...filters }) {
  // $1 is the user id, so filter parameters start at $2.
  const { where, params } = buildFilters(filters, USER_FILTERS, 1);
  const { rows } = await query(
    `SELECT s.id, s.name, s.address,
            agg.avg_rating                AS rating,
            COALESCE(agg.rating_count, 0) AS "ratingCount",
            mine.rating                   AS "myRating"
     FROM stores s
     ${RATING_AGG}
     LEFT JOIN ratings mine ON mine.store_id = s.id AND mine.user_id = $1
     ${where}
     ${buildOrderBy(sortBy, order, USER_SORT, 'name', 's.id')}`,
    [userId, ...params]
  );
  return rows;
}

// Insert the rating, or update it if this user already rated this store.
export async function upsertRating(userId, storeId, rating) {
  const store = await query('SELECT id FROM stores WHERE id = $1', [storeId]);
  if (!store.rowCount) throw new HttpError(404, 'Store not found');

  const { rows } = await query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating
     RETURNING rating, (xmax = 0) AS created`,
    [userId, storeId, rating]
  );
  const { rows: agg } = await query(
    `SELECT ROUND(AVG(rating), 2)::float AS rating, COUNT(*)::int AS "ratingCount"
     FROM ratings WHERE store_id = $1`,
    [storeId]
  );
  return {
    storeId,
    myRating: rows[0].rating,
    created: rows[0].created,
    rating: agg[0].rating,
    ratingCount: agg[0].ratingCount,
  };
}

// ---------- Store owner ----------

const RATER_SORT = {
  name: 'u.name',
  email: 'u.email',
  rating: 'r.rating',
  updatedAt: 'r.updated_at',
};

export async function getOwnerDashboard(ownerId, { sortBy, order }) {
  const { rows: stores } = await query(
    `SELECT s.id, s.name, s.email, s.address,
            agg.avg_rating                AS "averageRating",
            COALESCE(agg.rating_count, 0) AS "ratingCount"
     FROM stores s
     ${RATING_AGG}
     WHERE s.owner_id = $1`,
    [ownerId]
  );
  const store = stores[0];
  if (!store) return { store: null, raters: [] };

  const { rows: raters } = await query(
    `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS "updatedAt"
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     WHERE r.store_id = $1
     ${buildOrderBy(sortBy, order, RATER_SORT, 'updatedAt', 'r.id')}`,
    [store.id]
  );
  return { store, raters };
}
