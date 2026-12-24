import { useEffect, useRef } from 'react';
import './PopPanel.css';

export default function PopPanel({ title, onClose, wide, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={wide ? 'pop pop-wide' : 'pop'}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
    >
      <div className="pop-head">
        <h3>{title}</h3>
        <button type="button" onClick={onClose}>✕</button>
      </div>
      {children}
    </dialog>
  );
}