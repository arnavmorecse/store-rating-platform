import * as users from '../services/user.service.js';
import * as stores from '../services/store.service.js';

export async function dashboard(_req, res) {
  res.json(await users.getDashboardStats());
}

export async function listUsers(req, res) {
  res.json({ users: await users.listUsers(req.valid.query) });
}

export async function getUser(req, res) {
  res.json({ user: await users.getUserDetails(req.valid.params.id) });
}

export async function createUser(req, res) {
  res.status(201).json({ user: await users.createUser(req.valid.body) });
}

export async function listStores(req, res) {
  res.json({ stores: await stores.listStoresForAdmin(req.valid.query) });
}

export async function createStore(req, res) {
  res.status(201).json({ store: await stores.createStore(req.valid.body) });
}

export async function availableOwners(_req, res) {
  res.json({ owners: await users.listAvailableOwners() });
}
