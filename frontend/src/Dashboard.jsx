import { useEffect, useState } from 'react';
import { api } from './api';
import AddJob from './AddJob';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

function today() {
  return new Date().toLocaleDateString('en-CA');
}

function toDateInput(value) {
  return value ? value.slice(0, 10) : '';
}

function isDue(item) {
  if (!item.followUpDate) return false;
  if (item.status === 'Offer' || item.status === 'Rejected') return false;
  return item.followUpDate.slice(0, 10) <= today();
}

function Details({ item, onSaved, onError }) {
  const [appliedDate, setAppliedDate] = useState(toDateInput(item.appliedDate));
  const [followUpDate, setFollowUpDate] = useState(toDateInput(item.followUpDate));
  const [notes, setNotes] = useState(item.notes || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await api('/jobs/' + item.job._id + '/application', {
        method: 'PATCH',
        body: JSON.stringify({
          appliedDate: appliedDate || null,
          followUpDate: followUpDate || null,
          notes,
        }),
      });
      onSaved();
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="details">
      <label>Applied on <input type="date" value={appliedDate} onChange={(e) => setAppliedDate(e.target.value)} /></label>
      <label>Follow up on <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} /></label>
      <textarea placeholder="Notes: contacts, interview dates, what to prepare" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save details'}</button>
    </div>
  );
}

export default function Dashboard({ onOpen }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [openId, setOpenId] = useState(null);

  async function load() {
    try {
      setItems(await api('/jobs'));
    } catch (err) {
      setError(err.message);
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
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(jobId) {
    if (!window.confirm('Delete this job?')) return;
    try {
      await api('/jobs/' + jobId, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const counts = { All: items.length };
  STATUSES.forEach((s) => {
    counts[s] = items.filter((i) => i.status === s).length;
  });
  const visible = filter === 'All' ? items : items.filter((i) => i.status === filter);
  const dueCount = items.filter(isDue).length;

  return (
    <div>
      <AddJob onAdded={load} />
      <h2>My applications</h2>
      {error && <p>{error}</p>}
      {dueCount > 0 && <p className="warn">{dueCount} follow-up(s) due</p>}

      <div className="tabs">
        {['All', ...STATUSES].map((s) => (
          <button key={s} className={filter === s ? 'tab active' : 'tab'} onClick={() => setFilter(s)}>
            {s} ({counts[s]})
          </button>
        ))}
      </div>

      {items.length === 0 && <p>No jobs yet. Add your first one above.</p>}
      {items.length > 0 && visible.length === 0 && <p>No jobs with this status.</p>}

      {visible.map((item) => (
        <div key={item._id} className="job-card">
          <div className="job-row">
            <span><strong>{item.job.title}</strong> at {item.job.company}</span>
            <select value={item.status} onChange={(e) => changeStatus(item, e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button onClick={() => onOpen(item.job._id)}>Open</button>
            <button onClick={() => setOpenId(openId === item._id ? null : item._id)}>
              {openId === item._id ? 'Hide details' : 'Details'}
            </button>
            <button onClick={() => remove(item.job._id)}>Delete</button>
          </div>
          {isDue(item) && <small className="due">Follow-up due</small>}
          {openId === item._id && <Details item={item} onSaved={load} onError={setError} />}
        </div>
      ))}
    </div>
  );
}