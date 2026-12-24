import { useState } from 'react';
import Brand from './Brand';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';
import Resumes from './Resumes';
import JobDetails from './JobDetails';
import JobSidebar from './JobSidebar';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));
  const [showSignup, setShowSignup] = useState(false);
  const [view, setView] = useState('jobs');
  const [openJobId, setOpenJobId] = useState(null);

  function logout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
    setView('jobs');
    setOpenJobId(null);
  }

  function go(next) {
    setView(next);
    setOpenJobId(null);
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
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="nav" aria-label="Main">
            <button
              type="button"
              className={view === 'jobs' ? 'nav-link active' : 'nav-link'}
              aria-current={view === 'jobs' ? 'page' : undefined}
              onClick={() => go('jobs')}
            >
              Jobs
            </button>
            <button
              type="button"
              className={view === 'resumes' ? 'nav-link active' : 'nav-link'}
              aria-current={view === 'resumes' ? 'page' : undefined}
              onClick={() => go('resumes')}
            >
              Resumes
            </button>
          </nav>
          <div className="topbar-spacer" />
          <button type="button" className="btn btn-text btn-sm" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="page">
        {view === 'resumes' ? (
          <Resumes />
        ) : openJobId ? (
          <div className="jsb-layout">
  <JobSidebar currentId={openJobId} onSelect={setOpenJobId} />
  <div>
    <JobDetails key={openJobId} jobId={openJobId} onBack={() => setOpenJobId(null)} />
  </div>
</div>
        ) : (
          <Dashboard onOpen={setOpenJobId} />
        )}
      </main>
    </div>
  );
}
