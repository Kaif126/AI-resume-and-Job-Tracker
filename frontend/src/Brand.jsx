// Change the name here and it updates everywhere.
export const APP_NAME = 'AI resume match and job tracker';

export default function Brand() {
  return (
    <div className="brand">
      <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true">
        <rect className="brand-mark-bg" width="28" height="28" rx="7" />
        <path className="brand-check" d="M8 14.5l4 4 8-9" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{APP_NAME}</span>
    </div>
  );
}
