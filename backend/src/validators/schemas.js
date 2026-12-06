import { z } from 'zod';

// Field rules from the assignment. The frontend repeats them in
// frontend/src/utils/validators.js so users see errors before submitting;
// the server checks again because the browser can be bypassed.

export const nameField = z
  .string({ error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');

export const emailField = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(255, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

export const addressField = z
  .string({ error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must be at most 400 characters');

export const passwordField = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be 8-16 characters')
  .max(16, 'Password must be 8-16 characters')
  .regex(/[A-Z]/, 'Password needs at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password needs at least one special character');

export const roleField = z.enum(['ADMIN', 'USER', 'OWNER'], {
  error: 'Role must be ADMIN, USER or OWNER',
});

const sortOrder = z.enum(['asc', 'desc']).optional();
const optionalText = z.string().trim().max(400).optional();

// ---------- Request bodies ----------

export const signupSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  password: passwordField,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordField,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current one',
  });

export const createUserSchema = signupSchema.extend({ role: roleField });

export const createStoreSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  ownerId: z.coerce.number().int().positive().nullable().optional(),
});

export const ratingSchema = z.object({
  rating: z.coerce
    .number({ error: 'Rating must be a number' })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
});

// ---------- Query strings (filters + sorting) ----------

export const listUsersQuery = z.object({
  name: optionalText,
  email: optionalText,
  address: optionalText,
  role: roleField.optional().or(z.literal('').transform(() => undefined)),
  sortBy: z.enum(['name', 'email', 'address', 'role', 'createdAt']).optional(),
  order: sortOrder,
});

export const listStoresQuery = z.object({
  name: optionalText,
  email: optionalText,
  address: optionalText,
  sortBy: z.enum(['name', 'email', 'address', 'rating', 'createdAt']).optional(),
  order: sortOrder,
});

export const userStoresQuery = z.object({
  name: optionalText,
  address: optionalText,
  sortBy: z.enum(['name', 'address', 'rating', 'myRating']).optional(),
  order: sortOrder,
});

export const ownerRatersQuery = z.object({
  sortBy: z.enum(['name', 'email', 'rating', 'updatedAt']).optional(),
  order: sortOrder,
});

export const idParam = z.object({
  id: z.coerce.number().int().positive('Invalid id'),
});
