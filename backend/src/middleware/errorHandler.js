import { HttpError } from '../utils/httpError.js';

export function notFound(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// One place that turns any thrown error into a JSON response.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // Postgres unique-constraint violation, e.g. duplicate email.
  if (err.code === '23505') {
    const field = /email/i.test(err.constraint || '') ? 'email' : undefined;
    return res.status(409).json({
      message: field ? 'This email is already registered' : 'Duplicate record',
      fields: field ? { email: 'This email is already registered' } : undefined,
    });
  }
  // Malformed JSON body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }

  const status = err instanceof HttpError ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
    fields: err.details,
  });
}
