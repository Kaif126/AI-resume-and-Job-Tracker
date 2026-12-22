import { useState } from 'react';

import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';
import Resumes from './Resumes';
import JobDetails from './JobDetails';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));
  const [showSignup, setShowSignup] = useState(false);
  const [view, setView] = useState('jobs');
  const [openJobId, setOpenJobId] = useState(null);

  function logout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
  }

  if (!loggedIn) {
    return showSignup ? (
      <Signup onDone={() => setShowSignup(false)} />
    ) : (
      <Login onLogin={() => setLoggedIn(true)} onSignup={() => setShowSignup(true)} />
    );
  }

  return (
    <div>
      <nav>
        <button onClick={() => { setView('jobs'); setOpenJobId(null); }}>Jobs</button>
        <button onClick={() => setView('resumes')}>Resumes</button>
        <button onClick={logout}>Logout</button>
      </nav>
      {view === 'resumes' ? (
  <Resumes />
) : openJobId ? (
  <JobDetails jobId={openJobId} onBack={() => setOpenJobId(null)} />
) : (
  <Dashboard onOpen={setOpenJobId} />
)}
    </div>
  );
}