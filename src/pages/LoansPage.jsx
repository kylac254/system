import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState.jsx";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api("/loans").then(({ data }) => setLoans(data)).catch(setError).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  async function returnBook(loan) {
    try {
      await api(`/loans/${loan.id}/return`, { method: "POST" });
      load();
    } catch (requestError) {
      setError(requestError);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading"><div><span className="eyebrow">BORROWING DESK</span><h1>Your loan history.</h1><p className="muted">Keep an eye on due dates and return books when you’re done.</p></div></section>
      <section className="panel">
        {loading ? <LoadingState message="Loading loan history…" /> : error ? <ErrorState error={error} onRetry={load} /> : loans.length ? (
          <div className="table-wrap"><table><thead><tr><th>Book</th>{loans[0].member_name && <th>Member</th>}<th>Borrowed</th><th>Due date</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {loans.map((loan) => <tr key={loan.id}><td><div className="book-title-cell"><span className="mini-cover">{loan.title.charAt(0)}</span><div><strong>{loan.title}</strong><span>{loan.author}</span></div></div></td>{loan.member_name && <td>{loan.member_name}</td>}<td>{new Date(loan.borrowed_at).toLocaleDateString()}</td><td>{new Date(loan.due_at).toLocaleDateString()}</td><td><span className={`status ${loan.returned_at ? "status-active" : loan.overdue ? "status-overdue" : ""}`}>{loan.returned_at ? "Returned" : loan.overdue ? "Overdue" : "On loan"}</span></td><td className="actions-cell">{!loan.returned_at && loan.has_content && <Link className="button button-outline button-small" to={`/reader/${loan.id}`}>Read book</Link>}{!loan.returned_at && <button className="button button-outline button-small" onClick={() => returnBook(loan)}>Return book</button>}</td></tr>)}
          </tbody></table></div>
        ) : <EmptyState>No loans yet. Browse the collection to borrow a book.</EmptyState>}
      </section>
    </main>
  );
}
