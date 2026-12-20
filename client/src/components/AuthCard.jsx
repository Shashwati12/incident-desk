export function AuthCard({ title, children }) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="brand">
          <img src="/favicon.svg" alt="" width="26" height="26" />
          Incident Desk
        </p>
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
