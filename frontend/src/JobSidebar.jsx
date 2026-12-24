import { useEffect, useState } from 'react';
import { api } from './api';
import './JobSidebar.css';

export default function JobSidebar({ currentId, onSelect }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/jobs').then(setItems).catch((err) => setError(err.message));
  }, []);

  return (
    <aside className="jsb">
      <h3>My jobs</h3>
      {error && <p>{error}</p>}
      {items.map((item) => (
        <button
          key={item._id}
          type="button"
          className={item.job._id === currentId ? 'jsb-item jsb-active' : 'jsb-item'}
          onClick={() => onSelect(item.job._id)}
        >
          <strong>{item.job.title}</strong>
          <span>{item.job.company} · {item.status}</span>
        </button>
      ))}
    </aside>
  );
}