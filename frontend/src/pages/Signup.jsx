import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import FormField from '../components/FormField';
import { useAuth } from '../context/auth';
import { useForm } from '../hooks/useForm';
import { LIMITS, rules } from '../utils/validators';

const schema = {
  name: rules.name,
  email: rules.email,
  address: rules.address,
  password: rules.password,
};

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const { field, handleSubmit, formError, submitting } = useForm(
    { name: '', email: '', address: '', password: '' },
    schema
  );

  const onSubmit = handleSubmit(async (values) => {
    await signup({ ...values, name: values.name.trim(), address: values.address.trim() });
    navigate('/stores', { replace: true });
  });

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate>
        <p className="eyebrow">Get started</p>
        <h1>Create your account</h1>
        <p className="lede">Sign up to rate the stores you visit.</p>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Full name" autoComplete="name" maxCount={LIMITS.nameMax} autoFocus {...field('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...field('email')} />
        <FormField label="Address" as="textarea" rows={3} autoComplete="street-address" maxCount={LIMITS.addressMax} {...field('address')} />
        <FormField label="Password" type="password" autoComplete="new-password" {...field('password')} />
        <p className="hint">8–16 characters, with at least one uppercase letter and one special character.</p>
        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
