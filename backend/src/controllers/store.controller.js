import * as stores from '../services/store.service.js';

// Normal user: browse stores with their own rating alongside the average.
export async function list(req, res) {
  res.json({ stores: await stores.listStoresForUser(req.user.id, req.valid.query) });
}

// Normal user: submit a new rating or change an existing one.
export async function rate(req, res) {
  const result = await stores.upsertRating(
    req.user.id,
    req.valid.params.id,
    req.valid.body.rating
  );
  res.status(result.created ? 201 : 200).json(result);
}

// Store owner: their store, its average, and who rated it.
export async function ownerDashboard(req, res) {
  res.json(await stores.getOwnerDashboard(req.user.id, req.valid.query));
}
