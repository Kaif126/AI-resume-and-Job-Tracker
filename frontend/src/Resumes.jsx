import { useEffect, useState } from 'react';
import { api } from './api';

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      setResumes(await api('/resumes'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function upload() {
    if (uploading) return;
    if (!file) {
      setError('Choose a PDF file first');
      return;
    }
    setError('');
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
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await api('/resumes/' + id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Upload a resume</h2>
      <input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input key={fileKey} type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={upload} disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</button>
      {error && <p>{error}</p>}
      {preview && (
        <div>
          <p>Does this look like your resume? If it looks like nonsense, delete it and try another file.</p>
          <pre>{preview}</pre>
        </div>
      )}
      <h2>My resumes</h2>
      {resumes.length === 0 && <p>No resumes yet.</p>}
      {resumes.map((r) => (
        <div key={r._id}>
          {r.title} ({r.fileName})
          <button onClick={() => remove(r._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}