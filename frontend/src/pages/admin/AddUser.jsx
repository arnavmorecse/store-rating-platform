import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import FormField from '../../components/FormField';
import { useForm } from '../../hooks/useForm';
import { LIMITS, rules } from '../../utils/validators';

const schema = {
  name: rules.name,
  email: rules.email,
  address: rules.address,
  password: rules.password,
  role: rules.required('Role'),
};

export default function AddUser() {
  const navigate = useNavigate();
  const { field, handleSubmit, formError, submitting } = useForm(
    { name: '', email: '', address: '', password: '', role: 'USER' },
    schema
  );

  const onSubmit = handleSubmit(async (values) => {
    const { user } = await api('/admin/users', {
      method: 'POST',
      body: { ...values, name: values.name.trim(), address: values.address.trim() },
    });
    navigate(`/admin/users/${user.id}`);
  });

  return (
    <section className="narrow">
      <Link to="/admin/users" className="back-link">← All users</Link>
      <h1>Add user</h1>
      <p className="page-sub">Create a member, store owner or administrator account.</p>
      <form className="card" onSubmit={onSubmit} noValidate>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Full name" maxCount={LIMITS.nameMax} {...field('name')} />
        <FormField label="Email" type="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={3} maxCount={LIMITS.addressMax} {...field('address')} />
        <FormField label="Password" type="password" autoComplete="new-password" {...field('password')} />
        <p className="hint">8–16 characters, with at least one uppercase letter and one special character.</p>
        <FormField label="Role" as="select" {...field('role')}>
          <option value="USER">Normal user</option>
          <option value="ADMIN">Administrator</option>
          <option value="OWNER">Store owner</option>
        </FormField>
        <button className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Create user'}
        </button>
      </form>
    </section>
  );
}
