import Brand from './Brand';

export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Brand />
        <div>
          <h1>See how well your resume fits a job before you apply.</h1>
          <p>
            Save a job, pick a resume, and get a score with the skills you match and the ones you lack.
            Then track the application until you hear back.
          </p>
        </div>
        <ul className="auth-points">
          <li>Match a resume to a job description with AI.</li>
          <li>Keep every application and its stage in one list.</li>
          <li>See which follow-ups are due.</li>
        </ul>
      </aside>
      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
