import { useEffect, useState } from 'react';
import { api } from './api';
import PopPanel from './PopPanel';

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  async function load() {
    try {
      setResumes(await api('/resumes'));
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

  function openAdd() {
    if (!uploading) {
      setTitle('');
      setFile(null);
      setPreview('');
      setFormError('');
    }
    setAdding(true);
  }

  async function upload(e) {
    e.preventDefault();
    if (uploading) return;
    if (!file) {
      setFormError('Choose a PDF file first.');
      return;
    }
    setFormError('');
    setPreview('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('title', title);
      const data = await api('/resumes', { method: 'POST', body: formData });
      setPreview(data.preview);
      setTitle('');
      setFile(null);
      setFileKey(fileKey + 1);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function confirmDelete() {
    const id = toDelete._id;
    setToDelete(null);
    try {
      await api('/resumes/' + id, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Resumes</h1>
          <p>Upload a PDF. The app reads its text so it can be matched against your jobs.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>Add resume</button>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <div className="panel"><p className="muted">Loading your resumes.</p></div>
      ) : resumes.length === 0 ? (
        <div className="panel empty">
          <h3>No resumes yet</h3>
          <p className="muted">Add your first PDF. You need one before you can run a match.</p>
        </div>
      ) : (
        <div className="list">
          {resumes.map((r) => (
            <div key={r._id} className="resume-row">
              <div className="role">
                <div className="role-title">{r.title}</div>
                <div className="role-sub">
                  {r.fileName}, added {new Date(r.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <button type="button" className="btn btn-text btn-sm btn-danger-text" onClick={() => setToDelete(r)}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {adding && (
        <PopPanel title="Add a resume" onClose={() => setAdding(false)}>
          <form className="stack" onSubmit={upload}>
            <label className="field">
              <span>Name <span className="hint">(optional)</span></span>
              <input className="input" type="text" placeholder="Frontend resume" value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>

            <div className="field">
              <span>PDF file</span>
              <label className="file">
                <input key={fileKey} type="file" accept="application/pdf" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
                <span className="btn btn-quiet btn-sm">Choose PDF</span>
                <span className="file-name">{file ? file.name : 'No file chosen'}</span>
              </label>
            </div>

            {formError && <div className="alert alert-error" role="alert">{formError}</div>}

            <button className="btn btn-primary" type="submit" disabled={uploading}>
              {uploading && <span className="spinner" aria-hidden="true" />}
              {uploading ? 'Uploading' : 'Upload resume'}
            </button>

            <p className="muted small">
              When you run a match, the resume text is sent to an AI service. Use a version without details you want to keep private.
            </p>
          </form>

          {preview && (
            <div>
              <h3>Uploaded. Check the text we read</h3>
              <p className="muted small">If this looks scrambled, delete the resume and try another PDF.</p>
              <pre className="preview">{preview}</pre>
            </div>
          )}
        </PopPanel>
      )}

      {toDelete && (
        <PopPanel title="Delete this resume?" onClose={() => setToDelete(null)}>
          <p>"{toDelete.title}" will be deleted.</p>
          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={confirmDelete}>Delete resume</button>
            <button type="button" className="btn btn-quiet" onClick={() => setToDelete(null)}>Cancel</button>
          </div>
        </PopPanel>
      )}
    </div>
  );
}