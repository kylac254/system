import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../components/AuthContext.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState.jsx";

function prettyDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api("/dashboard").then(({ data }) => setDashboard(data)).catch(setError).finally(() => setLoading(false));
  }
  useEffect(load, []);

  if (loading) return <LoadingState message="Preparing your overview…" />;
  if (error) return <ErrorState error={error} onRetry={load} />;

  return (
    <main className="page-shell">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">{user.role === "admin" ? "LIBRARY AT A GLANCE" : "YOUR READING SPACE"}</span>
          <h1>{user.role === "admin" ? "Good to see you," : "Welcome back,"} {user.name.split(" ")[0]}.</h1>
          <p className="muted">{user.role === "admin" ? "Here’s what’s happening at your library today." : "A good book is waiting whenever you are."}</p>
        </div>
        <Link className="button button-dark" to="/books">Explore the collection <span aria-hidden="true">→</span></Link>
      </section>

      {dashboard.role === "admin" ? (
        <section className="stats-grid">
          <Stat label="Book copies" value={dashboard.total_books} icon="▤" />
          <Stat label="Active loans" value={dashboard.active_loans} icon="↗" />
          <Stat label="Overdue loans" value={dashboard.overdue_loans} icon="◷" alert={dashboard.overdue_loans > 0} />
          <Stat label="Active members" value={dashboard.members} icon="♧" />
        </section>
      ) : (
        <section className="panel">
          <div className="section-heading">
            <div><span className="eyebrow">ON YOUR NIGHTSTAND</span><h2>Currently borrowed</h2></div>
            <Link to="/loans" className="inline-link">View loan history →</Link>
          </div>
          {dashboard.currentLoans.length ? (
            <div className="loan-cards">
              {dashboard.currentLoans.map((loan) => (
                <article className={`loan-card ${loan.overdue ? "loan-card-overdue" : ""}`} key={loan.id}>
                  <div className="cover-placeholder">{loan.title.charAt(0)}</div>
                  <div className="loan-info"><h3>{loan.title}</h3><p>{loan.author}</p><span className={loan.overdue ? "status status-overdue" : "status"}>{loan.overdue ? "Overdue" : "Due"} {prettyDate(loan.due_at)}</span></div>
                </article>
              ))}
            </div>
          ) : <EmptyState>No active loans. Find something wonderful to read.</EmptyState>}
        </section>
      )}

      <section className="collection-callout">
        <div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>There’s always another story.</h2><p>Browse new favorites and timeless classics in the collection.</p></div>
        <Link className="button button-outline" to="/books">Browse books <span aria-hidden="true">→</span></Link>
        <span className="callout-decoration" aria-hidden="true">✳</span>
      </section>
    </main>
  );
}

function Stat({ label, value, icon, alert }) {
  return <article className={`stat-card ${alert ? "stat-alert" : ""}`}><span className="stat-icon">{icon}</span><strong>{value}</strong><span>{label}</span></article>;
}
