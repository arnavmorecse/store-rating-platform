import { HttpError } from '../utils/httpError.js';

// validate(schema, 'body' | 'query' | 'params')
// Parses the chosen part of the request and stores the clean result on
// req.valid[source], so controllers never touch raw, unchecked input.
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      fields[key] ??= issue.message; // first message per field
    }
    return next(new HttpError(400, 'Validation failed', fields));
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};
