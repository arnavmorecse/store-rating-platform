import { useState } from 'react';
import { api } from '../api/client';
import FormField from '../components/FormField';
import { useForm } from '../hooks/useForm';
import { rules } from '../utils/validators';

const schema = {
  currentPassword: rules.required('Current password'),
  newPassword: (v, all) =>
    rules.password(v) || (v === all.currentPassword ? 'New password must be different from the current one' : ''),
  confirmPassword: (v, all) => (v === all.newPassword ? '' : 'Passwords do not match'),
};

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function ChangePassword() {
  const [done, setDone] = useState(false);
  const { field, handleSubmit, formError, submitting, setValues } = useForm(EMPTY, schema);

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setDone(false);
    await api('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } });
    setValues(EMPTY);
    setDone(true);
  });

  return (
    <section className="narrow">
      <header className="page-head">
        <div>
          <h1>Change password</h1>
          <p className="page-sub">Use 8–16 characters with an uppercase letter and a special character.</p>
        </div>
      </header>
      <form className="card" onSubmit={onSubmit} noValidate>
        {done && <div className="alert alert-success" role="status">Password updated.</div>}
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Current password" type="password" autoComplete="current-password" {...field('currentPassword')} />
        <FormField label="New password" type="password" autoComplete="new-password" {...field('newPassword')} />
        <FormField label="Confirm new password" type="password" autoComplete="new-password" {...field('confirmPassword')} />
        <p className="hint">8–16 characters, with at least one uppercase letter and one special character.</p>
        <button className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </section>
  );
}
