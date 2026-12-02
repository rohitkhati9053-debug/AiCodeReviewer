import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
<<<<<<< HEAD
=======
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
>>>>>>> secondcommit

const validate = ({ name, email, password }, mode) => {
  const errors = {};
  if (mode === 'signup' && name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email';
  if (!/(?=.*[A-Za-z])(?=.*\d).{8,}/.test(password)) errors.password = 'Use 8+ chars with a letter and number';
  return errors;
};

export default function AuthPage({ mode }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    try {
      const nextErrors = validate(form, mode);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      setLoading(true);
      if (mode === 'signup') {
        await signup(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
      navigate('/');
    } catch (error) {
      setErrors({ form: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-copy">
<<<<<<< HEAD
        <p className="eyebrow">Resume-grade full-stack product</p>
=======
>>>>>>> secondcommit
        <h1>AI Code Reviewer</h1>
        <p>Structured code reviews with chat history, diffable fixes, secure sessions, and quota-saving cache.</p>
      </section>
      <form className="auth-card" onSubmit={submit}>
        <h2>{mode === 'signup' ? 'Create account' : 'Log in'}</h2>
        {errors.form ? <p className="form-error">{errors.form}</p> : null}
        {mode === 'signup' ? (
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            {errors.name ? <span>{errors.name}</span> : null}
          </label>
        ) : null}
        <label>
          Email
          <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          {errors.email ? <span>{errors.email}</span> : null}
        </label>
        <label>
          Password
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password ? <span>{errors.password}</span> : null}
        </label>
        <button className="primary-button full" disabled={loading} type="submit">
<<<<<<< HEAD
          {loading ? 'Working...' : mode === 'signup' ? 'Sign up' : 'Log in'}
=======
          {loading ? <LoadingSpinner label={mode === 'signup' ? 'Creating account' : 'Signing in'} /> : mode === 'signup' ? 'Sign up' : 'Log in'}
>>>>>>> secondcommit
        </button>
        <p>
          {mode === 'signup' ? 'Already have an account?' : 'New here?'}{' '}
          <Link to={mode === 'signup' ? '/login' : '/signup'}>{mode === 'signup' ? 'Log in' : 'Create one'}</Link>
        </p>
      </form>
    </main>
  );
}
