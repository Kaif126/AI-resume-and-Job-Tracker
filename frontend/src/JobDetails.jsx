import { useEffect, useState } from 'react';
import { api } from './api';

const AREAS = [
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
];

function scoreColor(n) {
  if (n >= 75) return '#2e9e5b';
  if (n >= 50) return '#d9a100';
  return '#d64545';
}

export default function JobDetails({ jobId, onBack }) {
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [match, setMatch] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api('/jobs/' + jobId);
        setJob(data.job);
        const list = await api('/resumes');
        setResumes(list);
        if (list.length > 0) setResumeId(list[0]._id);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [jobId]);

  async function runMatch(rerun) {
    if (running || !resumeId) return;
    setError('');
    setRunning(true);
    try {
      const data = await api('/jobs/' + jobId + '/match', {
        method: 'POST',
        body: JSON.stringify({ resumeId: resumeId, rerun }),
      });
      setMatch(data);
    } catch (err) {
      setError(match ? err.message + ' Showing your last saved result below.' : err.message);
    } finally {
      setRunning(false);
    }
  }

  if (!job) return <div><button onClick={onBack}>Back</button>{error && <p>{error}</p>}</div>;

  const r = match && match.result;

  return (
    <div>
      <button onClick={onBack}>Back</button>
      <h2>{job.title} at {job.company}</h2>
      {job.link && <p><a href={job.link} target="_blank" rel="noreferrer">Open job post</a></p>}
      <p>{job.description}</p>

      <h3>Match with a resume</h3>
      {resumes.length === 0 && <p>Upload a resume first, on the Resumes page.</p>}
      {resumes.length > 0 && (
        <div>
          <select value={resumeId} onChange={(e) => { setResumeId(e.target.value); setMatch(null); }}>
            {resumes.map((x) => (
              <option key={x._id} value={x._id}>{x.title}</option>
            ))}
          </select>
          <button onClick={() => runMatch(false)} disabled={running}>
            {running ? 'Analyzing... this can take a few seconds' : 'Run match'}
          </button>
        </div>
      )}
      {error && <p>{error}</p>}

      {r && (
        <div className="result">
          <div className="score-box" style={{ borderColor: scoreColor(r.score) }}>
            <div className="score-number" style={{ color: scoreColor(r.score) }}>{r.score}</div>
            <div>Overall match</div>
          </div>
          <small>Result from {new Date(r.updatedAt).toLocaleString()}{match.cached ? ' (saved)' : ''}</small>
          {match.outdated && <p className="warn">Your resume or this job changed after this result was made. Click "Run again" for a fresh one.</p>}
          <p>{r.summary}</p>

          {r.breakdown && AREAS.some(([key]) => r.breakdown[key]) && (
            <div className="section">
              <h4>Breakdown</h4>
              {AREAS.map(([key, label]) => r.breakdown[key] && (
                <div key={key} className="area">
                  <div className="area-head">
                    <span>{label}</span>
                    <span>{r.breakdown[key].score} / 100</span>
                  </div>
                  <div className="bar">
                    <div className="bar-fill" style={{ width: r.breakdown[key].score + '%', background: scoreColor(r.breakdown[key].score) }} />
                  </div>
                  <small>{r.breakdown[key].note}</small>
                </div>
              ))}
            </div>
          )}

          <div className="columns">
            <div className="section">
              <h4>What matches ({r.matchedSkills.length})</h4>
              {r.matchedSkills.length === 0 && <p>None</p>}
              {r.matchedSkills.map((s) => <span key={s} className="chip chip-good">{s}</span>)}
            </div>
            <div className="section">
              <h4>What is missing ({r.missingSkills.length})</h4>
              {r.missingSkills.length === 0 && <p>None</p>}
              {r.missingSkills.map((s) => <span key={s} className="chip chip-bad">{s}</span>)}
            </div>
          </div>

          <div className="section">
            <h4>How to improve</h4>
            <ol>
              {r.suggestions.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>

          <button onClick={() => runMatch(true)} disabled={running}>{running ? 'Analyzing...' : 'Run again'}</button>
        </div>
      )}
    </div>
  );
}