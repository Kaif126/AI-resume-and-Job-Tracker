import { useEffect, useState } from 'react';
import { api } from './api';
import PopPanel from './PopPanel';

const AREAS = [
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
];

function scoreColor(n) {
  if (n >= 75) return 'var(--good)';
  if (n >= 50) return 'var(--warn)';
  return 'var(--bad)';
}

function verdict(n) {
  if (n >= 80) return 'Strong fit';
  if (n >= 60) return 'Good fit';
  if (n >= 40) return 'Partial fit';
  return 'Weak fit';
}

// The bar grows from empty to its value, so a new result is easy to notice.
function Gauge({ value, color }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(Math.max(0, Math.min(100, value))), 30);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="gauge" aria-hidden="true">
      <div className="gauge-fill" style={{ width: width + '%', background: color }} />
    </div>
  );
}

export default function JobDetails({ jobId, onBack }) {
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [match, setMatch] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [showResult, setShowResult] = useState(false);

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
        body: JSON.stringify({ resumeId, rerun }),
      });
      setMatch(data);
      setShowResult(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  }

  const backButton = (
    <button type="button" className="btn btn-text btn-sm back" onClick={onBack}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back to jobs
    </button>
  );

  if (!job) {
    return (
      <div>
        {backButton}
        {error ? <div className="alert alert-error" role="alert">{error}</div> : <p className="muted">Loading the job.</p>}
      </div>
    );
  }

  const r = match && match.result;
  const href = job.link ? (/^https?:\/\//i.test(job.link) ? job.link : 'https://' + job.link) : '';

  return (
    <div>
      {backButton}

      <div className="page-head">
        <div>
          <h1>{job.title}</h1>
          <p>{job.company}</p>
        </div>
        {href && (
          <a className="btn btn-quiet btn-sm" href={href} target="_blank" rel="noreferrer">Open job post</a>
        )}
      </div>

      <div className="detail-grid">
        <section className="panel">
          <h2>Job description</h2>
          <div className="job-text">{job.description}</div>
        </section>

        <section className="panel">
          <h2>Match with a resume</h2>

          {resumes.length === 0 ? (
            <p className="muted">Upload a resume on the Resumes page, then come back to run a match.</p>
          ) : (
            <div className="match-controls">
              <select
                className="input"
                aria-label="Resume to match"
                value={resumeId}
                onChange={(e) => {
                  setResumeId(e.target.value);
                  setMatch(null);
                }}
              >
                {resumes.map((x) => (
                  <option key={x._id} value={x._id}>{x.title}</option>
                ))}
              </select>
              <button type="button" className="btn btn-primary" onClick={() => runMatch(false)} disabled={running}>
                {running && <span className="spinner" aria-hidden="true" />}
                {running ? 'Analyzing' : 'Run match'}
              </button>
            </div>
          )}

          {running && <p className="muted small hint-line">This can take 10 to 20 seconds.</p>}
          {error && <div className="alert alert-error" role="alert">{error}</div>}

          {r && showResult && (
  <PopPanel wide title="Match result" onClose={() => setShowResult(false)}>
  <div className="result" aria-live="polite">
    {error && <div className="alert alert-error" role="alert">{error}</div>}
              <div className="verdict">
                <div className="score" style={{ color: scoreColor(r.score) }}>
                  {r.score}<small>/100</small>
                </div>
                <div>
                  <h3>{verdict(r.score)}</h3>
                  <p className="muted small">
                    {match.cached ? 'Saved result' : 'New result'} from {new Date(r.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <Gauge value={r.score} color={scoreColor(r.score)} />

              {match.outdated && (
                <div className="alert alert-warn">
                  Your resume or this job changed after this result was made. Run again for a fresh one.
                </div>
              )}

              <p className="summary">{r.summary}</p>

              {r.breakdown && AREAS.some(([key]) => r.breakdown[key]) && (
                <div className="block">
                  <h4>Breakdown</h4>
                  {AREAS.map(([key, label]) =>
                    r.breakdown[key] ? (
                      <div key={key} className="area">
                        <span className="area-label">{label}</span>
                        <Gauge value={r.breakdown[key].score} color={scoreColor(r.breakdown[key].score)} />
                        <span className="area-score">{r.breakdown[key].score}</span>
                        <span className="area-note">{r.breakdown[key].note}</span>
                      </div>
                    ) : null
                  )}
                </div>
              )}

              <div className="skill-groups block">
                <div>
                  <h4>Matched ({r.matchedSkills.length})</h4>
                  {r.matchedSkills.length === 0 && <p className="muted small">None found.</p>}
                  {r.matchedSkills.map((s) => (
                    <span key={s} className="chip chip-good">{s}</span>
                  ))}
                </div>
                <div>
                  <h4>Missing ({r.missingSkills.length})</h4>
                  {r.missingSkills.length === 0 && <p className="muted small">None missing.</p>}
                  {r.missingSkills.map((s) => (
                    <span key={s} className="chip chip-bad">{s}</span>
                  ))}
                </div>
              </div>

              <div className="block">
                <h4>What to improve</h4>
                <ol className="tips">
                  {r.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>

              <button type="button" className="btn btn-quiet btn-sm" onClick={() => runMatch(true)} disabled={running}>
                {running ? 'Analyzing' : 'Run again'}
              </button>
            </div>
            </PopPanel>
          )}
        </section>
      </div>
    </div>
  );
}
