import { useState } from 'react';
import { api } from './api';

const EMPTY = { title: '', company: '', link: '', description: '' };

export default function AddJob({ onAdded }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function save() {
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      await api('/jobs', { method: 'POST', body: JSON.stringify(form) });
      setForm(EMPTY);
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2>Add a job</h2>
      <input placeholder="Job title" value={form.title} onChange={(e) => update('title', e.target.value)} />
      <input placeholder="Company" value={form.company} onChange={(e) => update('company', e.target.value)} />
      <input placeholder="Link (optional)" value={form.link} onChange={(e) => update('link', e.target.value)} />
      <textarea placeholder="Paste the job description" value={form.description} onChange={(e) => update('description', e.target.value)} />
      <button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save job'}</button>
      {error && <p>{error}</p>}
    </div>
  );
}