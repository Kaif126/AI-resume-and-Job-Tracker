import { useState } from 'react';
import { api } from './api';

const EMPTY = { title: '', company: '', link: '', description: '' };

export default function AddJob({ onAdded, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      await api('/jobs', { method: 'POST', body: JSON.stringify(form) });
      await onAdded();
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="panel add-job" onSubmit={save}>
      <div className="panel-head">
        <h2>Add a job</h2>
        <p className="muted">Paste the full description. The match reads it, so more detail gives a better score.</p>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Job title</span>
          <input className="input" type="text" required value={form.title} onChange={(e) => update('title', e.target.value)} />
        </label>
        <label className="field">
          <span>Company</span>
          <input className="input" type="text" required value={form.company} onChange={(e) => update('company', e.target.value)} />
        </label>
        <label className="field span-2">
          <span>Link <span className="hint">(optional)</span></span>
          <input className="input" type="text" placeholder="https://" value={form.link} onChange={(e) => update('link', e.target.value)} />
        </label>
        <label className="field span-2">
          <span>Job description</span>
          <textarea className="input" rows={8} required value={form.description} onChange={(e) => update('description', e.target.value)} />
        </label>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving && <span className="spinner" aria-hidden="true" />}
          {saving ? 'Saving' : 'Save job'}
        </button>
        <button className="btn btn-quiet" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
