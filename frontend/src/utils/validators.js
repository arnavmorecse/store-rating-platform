// Same rules as backend/src/validators/schemas.js.
// Checking here gives instant feedback; the server still checks again.

export const LIMITS = { nameMin: 20, nameMax: 60, addressMax: 400, passMin: 8, passMax: 16 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const rules = {
  name(v) {
    const s = (v || '').trim();
    if (!s) return 'Name is required';
    if (s.length < LIMITS.nameMin) return `Name must be at least ${LIMITS.nameMin} characters`;
    if (s.length > LIMITS.nameMax) return `Name must be at most ${LIMITS.nameMax} characters`;
    return '';
  },
  email(v) {
    const s = (v || '').trim();
    if (!s) return 'Email is required';
    if (!EMAIL_RE.test(s)) return 'Enter a valid email address';
    return '';
  },
  address(v) {
    const s = (v || '').trim();
    if (!s) return 'Address is required';
    if (s.length > LIMITS.addressMax) return `Address must be at most ${LIMITS.addressMax} characters`;
    return '';
  },
  password(v) {
    const s = v || '';
    if (s.length < LIMITS.passMin || s.length > LIMITS.passMax) {
      return `Password must be ${LIMITS.passMin}-${LIMITS.passMax} characters`;
    }
    if (!/[A-Z]/.test(s)) return 'Password needs at least one uppercase letter';
    if (!/[^A-Za-z0-9]/.test(s)) return 'Password needs at least one special character';
    return '';
  },
  required: (label) => (v) => ((v ?? '').toString().trim() ? '' : `${label} is required`),
};

// validate({ name: 'x' }, { name: rules.name }) -> { name: 'Name must be...' }
export function validate(values, schema) {
  const errors = {};
  for (const [field, rule] of Object.entries(schema)) {
    const message = rule(values[field], values);
    if (message) errors[field] = message;
  }
  return errors;
}
