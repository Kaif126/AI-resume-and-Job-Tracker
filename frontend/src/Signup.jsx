import { useState } from 'react';
import { api } from './api';

export default function Signup({ onDone }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  async function handleSubmit() {
    setError('');
    try {
      await api('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setCreated(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (created) {
    return (
      <div>
        <p>Account created. Please log in.</p>
        <button onClick={onDone}>Go to login</button>
      </div>
    );
  }

  return (
    <div>
      <h2>Create account</h2>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleSubmit}>Sign up</button>
      <button onClick={onDone}>Back to login</button>
      {error && <p>{error}</p>}
    </div>
  );
}