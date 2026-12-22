import { useEffect, useState } from 'react';
import { api } from './api';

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
      setError(err.message);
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
        <div>
          <h3>Score: {r.score} / 100</h3>
          {match.outdated && <p>This result is older than your latest changes.</p>}
          <p>{r.summary}</p>
          <p><strong>Matched:</strong> {r.matchedSkills.join(', ') || 'none'}</p>
          <p><strong>Missing:</strong> {r.missingSkills.join(', ') || 'none'}</p>
          <ul>
            {r.suggestions.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          <button onClick={() => runMatch(true)} disabled={running}>Run again</button>
        </div>
      )}
    </div>
  );
}