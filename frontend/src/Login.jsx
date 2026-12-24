import { useState } from 'react';
import { api } from './api';
import AuthLayout from './AuthLayout';
import { useSlow } from './hooks';

// Optional: put a demo account here so visitors can try the app in one click.
const DEMO = { email: 'abc@gmail.com', password: 'abc12345' };

export default function Login({ onLogin, onSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const slow = useSlow(loading);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <h2>Log in</h2>
      <p className="muted auth-sub">Use your email and password to open your applications.</p>

      <form className="stack" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <label className="field">
          <span>Email</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label className="field">
          <span>Password</span>
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading && <span className="spinner" aria-hidden="true" />}
          {loading ? 'Logging in' : 'Log in'}
        </button>

        {slow && <p className="muted small">The server is waking up after being idle. This can take up to a minute.</p>}
      </form>

      {DEMO.email && (
        <button
          type="button"
          className="btn btn-quiet btn-block demo"
          onClick={() => {
            setEmail(DEMO.email);
            setPassword(DEMO.password);
          }}
        >
          Fill in the demo login
        </button>
      )}

      <p className="auth-switch muted">
        New here?{' '}
        <button type="button" className="link" onClick={onSignup}>Create an account</button>
      </p>
    </AuthLayout>
  );
}
