import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import FormField from '../../components/FormField';
import { useForm } from '../../hooks/useForm';
import { LIMITS, rules } from '../../utils/validators';

const schema = {
  name: (v) => rules.name(v).replace('Name', 'Store name'),
  email: rules.email,
  address: rules.address,
};

export default function AddStore() {
  const navigate = useNavigate();
  const [owners, setOwners] = useState([]);
  const { field, handleSubmit, formError, submitting } = useForm(
    { name: '', email: '', address: '', ownerId: '' },
    schema
  );

  // Only owners who don't already run a store can be picked.
  useEffect(() => {
    api('/admin/owners/available').then((res) => setOwners(res.owners)).catch(() => setOwners([]));
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    await api('/admin/stores', {
      method: 'POST',
      body: {
        name: values.name.trim(),
        email: values.email,
        address: values.address.trim(),
        ownerId: values.ownerId ? Number(values.ownerId) : null,
      },
    });
    navigate('/admin/stores');
  });

  return (
    <section className="narrow">
      <Link to="/admin/stores" className="back-link">← All stores</Link>
      <h1>Add store</h1>
      <p className="page-sub">Register a store and optionally assign its owner.</p>
      <form className="card" onSubmit={onSubmit} noValidate>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Store name" maxCount={LIMITS.nameMax} {...field('name')} />
        <FormField label="Store email" type="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={3} maxCount={LIMITS.addressMax} {...field('address')} />
        <FormField label="Owner (optional)" as="select" {...field('ownerId')}>
          <option value="">No owner yet</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </FormField>
        {owners.length === 0 && (
          <p className="hint">
            No free store owners. <Link to="/admin/users/new">Add a user</Link> with the Store owner role first.
          </p>
        )}
        <button className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Create store'}
        </button>
      </form>
    </section>
  );
}
