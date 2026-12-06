import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState.jsx";

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api("/members").then(({ data }) => setMembers(data)).catch(setError).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  async function toggle(member) {
    const action = member.active ? "deactivate" : "reactivate";
    if (!window.confirm(`${action[0].toUpperCase()}${action.slice(1)} ${member.name}'s account?`)) return;
    try {
      await api(`/members/${member.id}`, { method: "PATCH", body: { active: !member.active } });
      load();
    } catch (requestError) {
      setError(requestError);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading"><div><span className="eyebrow">PEOPLE & COMMUNITY</span><h1>Your library members.</h1><p className="muted">Manage memberships and see current borrowing activity.</p></div><span className="count-pill">{members.length} members</span></section>
      <section className="panel">
        {loading ? <LoadingState message="Loading members…" /> : error ? <ErrorState error={error} onRetry={load} /> : members.length ? (
          <div className="table-wrap"><table><thead><tr><th>Member</th><th>Joined</th><th>Active loans</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {members.map((member) => <tr key={member.id}><td><div className="member-cell"><span className="avatar">{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><div><strong>{member.name}</strong><span>{member.email}</span></div></div></td><td>{new Date(member.created_at).toLocaleDateString()}</td><td><Link className="inline-link" to={`/members/${member.id}`}>{member.active_loans} loans →</Link></td><td><span className={`status ${member.active ? "status-active" : "status-inactive"}`}>{member.active ? "Active" : "Inactive"}</span></td><td><button className={`text-button ${member.active ? "danger-text" : ""}`} onClick={() => toggle(member)}>{member.active ? "Deactivate" : "Reactivate"}</button></td></tr>)}
          </tbody></table></div>
        ) : <EmptyState>No member accounts yet.</EmptyState>}
      </section>
    </main>
  );
}
