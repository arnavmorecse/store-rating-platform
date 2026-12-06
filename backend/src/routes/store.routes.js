import { Router } from 'express';
import * as ctrl from '../controllers/store.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { userStoresQuery, ratingSchema, idParam, ownerRatersQuery } from '../validators/schemas.js';

export const storeRouter = Router();
storeRouter.use(authenticate, authorize('USER'));
storeRouter.get('/', validate(userStoresQuery, 'query'), ctrl.list);
// PUT because the call is idempotent: sending the same rating twice leaves one row.
storeRouter.put(
  '/:id/rating',
  validate(idParam, 'params'),
  validate(ratingSchema),
  ctrl.rate
);

export const ownerRouter = Router();
ownerRouter.use(authenticate, authorize('OWNER'));
ownerRouter.get('/dashboard', validate(ownerRatersQuery, 'query'), ctrl.ownerDashboard);
