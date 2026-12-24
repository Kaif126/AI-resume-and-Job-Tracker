import { useEffect, useState } from 'react';
import { api } from './api';
import AddJob from './AddJob';
import { useSlow } from './hooks';
import PopPanel from './PopPanel';

const STAGES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

function today() {
  return new Date().toLocaleDateString('en-CA');
}

function toDateInput(value) {
  return value ? value.slice(0, 10) : '';
}

function formatDate(value, utc) {
  if (!value) return '';
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (utc) options.timeZone = 'UTC';
  return new Date(value).toLocaleDateString(undefined, options);
}

function followUpState(item) {
  if (!item.followUpDate) return null;
  if (item.status === 'Offer' || item.status === 'Rejected') return 'closed';
  const day = item.followUpDate.slice(0, 10);
  const now = today();
  if (day < now) return 'overdue';
  if (day === now) return 'today';
  return 'later';
}

function FollowUp({ item }) {
  const state = followUpState(item);
  if (!state) return <span className="follow muted">Not set</span>;
  const date = formatDate(item.followUpDate, true);
  if (state === 'overdue') return <span className="follow overdue">Overdue, was {date}</span>;
  if (state === 'today') return <span className="follow today">Today</span>;
  if (state === 'closed') return <span className="follow muted">{date}</span>;
  return <span className="follow">{date}</span>;
}

function Details({ item, onSaved, onError }) {
  const [appliedDate, setAppliedDate] = useState(toDateInput(item.appliedDate));
  const [followUpDate, setFollowUpDate] = useState(toDateInput(item.followUpDate));
  const [notes, setNotes] = useState(item.notes || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaved(false);
    try {
      await api('/jobs/' + item.job._id + '/application', {
        method: 'PATCH',
        body: JSON.stringify({
          appliedDate: appliedDate || null,
          followUpDate: followUpDate || null,
          notes,
        }),
      });
      await onSaved();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="row-details" onSubmit={save}>
      <label className="field">
        <span>Applied on</span>
        <input className="input" type="date" value={appliedDate} onChange={(e) => setAppliedDate(e.target.value)} />
      </label>
      <label className="field">
        <span>Follow up on</span>
        <input className="input" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
      </label>
      <label className="field notes">
        <span>Notes</span>
        <textarea
          className="input"
          rows={3}
          placeholder="Contacts, interview dates, what to prepare"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <div className="form-actions notes">
        <button className="btn btn-primary btn-sm" type="submit" disabled={saving}>
          {saving ? 'Saving' : 'Save details'}
        </button>
        {saved && <span className="muted small" role="status">Saved</span>}
      </div>
    </form>
  );
}

export default function Dashboard({ onOpen }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const slow = useSlow(loading);

  async function load() {
    try {
      const rows = await api('/jobs');
      setItems(rows.filter((row) => row.job));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(item, status) {
    const body = { status };
    if (status === 'Applied' && !item.appliedDate) body.appliedDate = today();
    try {
      await api('/jobs/' + item.job._id + '/application', {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDelete() {
  const id = jobToDelete._id;
  setJobToDelete(null);
  try {
    await api('/jobs/' + id, { method: 'DELETE' });
    await load();
  } catch (err) {
    setError(err.message);
  }
}

  const counts = {};
  STAGES.forEach((s) => {
    counts[s] = items.filter((i) => i.status === s).length;
  });
  const total = items.length;
  const due = items.filter((i) => ['overdue', 'today'].includes(followUpState(i))).length;

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) => (!filter || i.status === filter) && (!q || (i.job.title + ' ' + i.job.company).toLowerCase().includes(q))
  );

  function summary() {
    if (total === 0) return 'Nothing here yet. Add a job to start tracking it.';
    const parts = [total + (total === 1 ? ' application' : ' applications')];
    if (counts.Interview) parts.push(counts.Interview + ' in interview');
    if (counts.Offer) parts.push(counts.Offer + (counts.Offer === 1 ? ' offer' : ' offers'));
    if (due) parts.push(due + (due === 1 ? ' follow-up due' : ' follow-ups due'));
    return parts.join(', ') + '.';
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Applications</h1>
          <p>{loading ? 'Loading your applications.' : summary()}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(!adding)}>
          {adding ? 'Close' : 'Add job'}
        </button>
      </div>

      {adding && (
  <PopPanel title="Add job" onClose={() => setAdding(false)}>
    <AddJob onAdded={() => { load(); setAdding(false); }} onClose={() => setAdding(false)} />
  </PopPanel>
)}

{jobToDelete && (
  <PopPanel title="Delete this job?" onClose={() => setJobToDelete(null)}>
    <p>"{jobToDelete.title}" and its application will be deleted.</p>
    <div className="form-actions">
      <button type="button" className="btn btn-primary" onClick={confirmDelete}>Delete job</button>
      <button type="button" className="btn btn-quiet" onClick={() => setJobToDelete(null)}>Cancel</button>
    </div>
  </PopPanel>
)}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}{' '}
          <button type="button" className="link" onClick={load}>Try again</button>
        </div>
      )}

      {loading && (
        <div className="panel">
          <p className="muted">Loading your applications.</p>
          {slow && <p className="muted small">The server is waking up after being idle. This can take up to a minute.</p>}
        </div>
      )}

      {!loading && !error && total === 0 && (
        <div className="panel empty">
          <h3>No applications yet</h3>
          <p className="muted">
            Add a job you are interested in and paste its description. Then match it against one of your resumes.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>Add your first job</button>
        </div>
      )}

      {!loading && total > 0 && (
        <>
          <section className="pipeline" aria-label="Pipeline">
            <div className="pipeline-bar">
              {STAGES.filter((s) => counts[s] > 0).map((s) => (
                <div
                  key={s}
                  className={'pipeline-seg st-' + s.toLowerCase()}
                  style={{ flexGrow: counts[s] }}
                  title={s + ': ' + counts[s]}
                />
              ))}
            </div>
            <div className="pipeline-legend">
              {STAGES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={'legend-btn st-' + s.toLowerCase() + (filter === s ? ' active' : '')}
                  aria-pressed={filter === s}
                  onClick={() => setFilter(filter === s ? null : s)}
                >
                  <span className="legend-label"><span className="dot" />{s}</span>
                  <span className="legend-count">{counts[s]}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="toolbar">
            <input
              className="input search"
              type="search"
              placeholder="Search by role or company"
              aria-label="Search applications"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {filter && (
              <button type="button" className="btn btn-quiet" onClick={() => setFilter(null)}>
                Show all stages
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="panel"><p className="muted">No applications match your search or stage filter.</p></div>
          ) : (
            <div className="list">
              <div className="list-head" aria-hidden="true">
                <span>Role</span>
                <span>Stage</span>
                <span>Follow-up</span>
                <span />
              </div>
              {visible.map((item) => (
                <div key={item._id} className="row">
                  <div className="row-main">
                    <div className="role">
                      <div className="role-title" title={item.job.title}>{item.job.title}</div>
                      <div className="role-sub">
                        {item.job.company}
                        {item.appliedDate
                          ? ', applied ' + formatDate(item.appliedDate, true)
                          : ', saved ' + formatDate(item.createdAt)}
                      </div>
                    </div>

                    <select
                      className={'stage st-' + item.status.toLowerCase()}
                      aria-label={'Stage for ' + item.job.title}
                      value={item.status}
                      onChange={(e) => changeStatus(item, e.target.value)}
                    >
                      {STAGES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>

                    <FollowUp item={item} />

                    <div className="actions">
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => onOpen(item.job._id)}>Open</button>
                      <button
                        type="button"
                        className="btn btn-text btn-sm"
                        aria-expanded={openId === item._id}
                        onClick={() => setOpenId(openId === item._id ? null : item._id)}
                      >
                        {openId === item._id ? 'Hide details' : 'Details'}
                      </button>
                      <button type="button" className="btn btn-text btn-sm btn-danger-text" onClick={() =>setJobToDelete(item.job)}>Delete</button>
                    </div>
                  </div>

                  {openId === item._id && <Details item={item} onSaved={load} onError={setError} />}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
