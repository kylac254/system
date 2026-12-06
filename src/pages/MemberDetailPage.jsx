import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState.jsx";

export default function MemberDetailPage() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    api(`/members/${id}`).then(({ data }) => setMember(data)).catch(setError);
  }, [id]);

  if (error) return <main className="page-shell"><ErrorState error={error} /></main>;
  if (!member) return <main className="page-shell"><LoadingState message="Loading member record…" /></main>;
  return (
    <main className="page-shell">
      <Link to="/members" className="back-link">← All members</Link>
      <section className="page-heading"><div><span className="eyebrow">MEMBER PROFILE</span><h1>{member.name}</h1><p className="muted">{member.email} · {member.active ? "Active member" : "Inactive member"}</p></div></section>
      <section className="panel"><div className="section-heading"><div><span className="eyebrow">BORROWING RECORD</span><h2>Loan history</h2></div></div>
        {member.loans.length ? <div className="table-wrap"><table><thead><tr><th>Book</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Status</th></tr></thead><tbody>{member.loans.map((loan) => <tr key={loan.id}><td><strong>{loan.title}</strong><div className="muted">{loan.author}</div></td><td>{new Date(loan.borrowed_at).toLocaleDateString()}</td><td>{new Date(loan.due_at).toLocaleDateString()}</td><td>{loan.returned_at ? new Date(loan.returned_at).toLocaleDateString() : "—"}</td><td><span className={`status ${loan.returned_at ? "status-active" : loan.overdue ? "status-overdue" : ""}`}>{loan.returned_at ? "Returned" : loan.overdue ? "Overdue" : "On loan"}</span></td></tr>)}</tbody></table></div> : <EmptyState>This member has no loans yet.</EmptyState>}
      </section>
    </main>
  );
}
