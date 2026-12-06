import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import FormField from '../components/FormField';
import { HOME_BY_ROLE, useAuth } from '../context/auth';
import { useForm } from '../hooks/useForm';
import { rules } from '../utils/validators';

const schema = {
  email: rules.required('Email'),
  password: rules.required('Password'),
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { field, handleSubmit, formError, submitting } = useForm({ email: '', password: '' }, schema);

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const user = await login(email.trim(), password);
    navigate(location.state?.from || HOME_BY_ROLE[user.role], { replace: true });
  });

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate>
        <p className="eyebrow">Welcome back</p>
        <h1>Log in to your account</h1>
        <p className="lede">One login for users, store owners and administrators.</p>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
        <FormField label="Email" type="email" autoComplete="email" autoFocus {...field('email')} />
        <FormField label="Password" type="password" autoComplete="current-password" {...field('password')} />
        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
        <p className="auth-switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
