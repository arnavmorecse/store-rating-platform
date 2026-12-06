import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createUserSchema,
  createStoreSchema,
  listUsersQuery,
  listStoresQuery,
  idParam,
} from '../validators/schemas.js';

const router = Router();

// Every route below requires a logged-in ADMIN.
router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', ctrl.dashboard);

router.get('/users', validate(listUsersQuery, 'query'), ctrl.listUsers);
router.post('/users', validate(createUserSchema), ctrl.createUser);
router.get('/users/:id', validate(idParam, 'params'), ctrl.getUser);

router.get('/stores', validate(listStoresQuery, 'query'), ctrl.listStores);
router.post('/stores', validate(createStoreSchema), ctrl.createStore);
router.get('/owners/available', ctrl.availableOwners);

export default router;
