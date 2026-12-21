import { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));

  function logout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  return (
    <div>
      <h2>Dashboard (<Dashboard />)</h2>
      <button onClick={logout}>Logout</button>
    </div>
  );
}