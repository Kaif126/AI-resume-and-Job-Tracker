import { useState } from 'react';
import { api } from './api';
import AuthLayout from './AuthLayout';
import { useSlow } from './hooks';

export default function Signup({ onDone }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const slow = useSlow(loading);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <AuthLayout>
        <h2>Account created</h2>
        <p className="muted auth-sub">You can log in with {email} now.</p>
        <button type="button" className="btn btn-primary btn-block" onClick={onDone}>Go to log in</button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h2>Create your account</h2>
      <p className="muted auth-sub">It takes a few seconds. You can add resumes and jobs right after.</p>

      <form className="stack" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <label className="field">
          <span>Name</span>
          <input className="input" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="field">
          <span>Email</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label className="field">
          <span>Password <span className="hint">(at least 8 characters)</span></span>
          <input className="input" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading && <span className="spinner" aria-hidden="true" />}
          {loading ? 'Creating account' : 'Create account'}
        </button>

        {slow && <p className="muted small">The server is waking up after being idle. This can take up to a minute.</p>}
      </form>

      <p className="auth-switch muted">
        Already have an account?{' '}
        <button type="button" className="link" onClick={onDone}>Log in</button>
      </p>
    </AuthLayout>
  );
}
