import { useEffect, useState } from 'react';
import { api } from './api';
import AddJob from './AddJob';

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard({ onOpen }){
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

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

  async function changeStatus(jobId, status) {
    try {
      await api('/jobs/' + jobId + '/application', {
        method: 'PATCH',
        body: JSON.stringify({ status }),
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

  return (
    <div>
      <AddJob onAdded={load} />
      <h2>My applications</h2>
      {error && <p>{error}</p>}
      {items.length === 0 && <p>No jobs yet. Add your first one above.</p>}
      {items.map((item) => (
        <div key={item._id}>
          <strong>{item.job.title}</strong> at {item.job.company}
          <select value={item.status} onChange={(e) => changeStatus(item.job._id, e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button onClick={() => remove(item.job._id)}>Delete</button>
          <button onClick={() => onOpen(item.job._id)}>Open</button>
        </div>
      ))}
    </div>
  );
}