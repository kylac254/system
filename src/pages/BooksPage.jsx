import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../components/AuthContext.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState.jsx";

const emptyBook = { title: "", author: "", category: "", isbn: "", totalCopies: 1 };

export default function BooksPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeLoans, setActiveLoans] = useState({});
  const [loansLoading, setLoansLoading] = useState(false);
  const [loansError, setLoansError] = useState(null);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyBook);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api(`/books?search=${encodeURIComponent(search)}&page=${page}&limit=10`)
      .then((response) => { setBooks(response.data); setPagination(response.pagination); })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [page, search]);
  useEffect(load, [load]);

  const loadLoans = useCallback(async () => {
    if (user?.role !== "member") {
      setActiveLoans({});
      setLoansError(null);
      setLoansLoading(false);
      return;
    }

    setLoansLoading(true);
    setLoansError(null);
    try {
      const { data } = await api("/loans");
      setActiveLoans(Object.fromEntries(
        data
          .filter((loan) => !loan.returned_at)
          .map((loan) => [loan.book_id, loan.id])
      ));
    } catch (requestError) {
      setLoansError(requestError);
    } finally {
      setLoansLoading(false);
    }
  }, [user?.id, user?.role]);
  useEffect(() => { loadLoans(); }, [loadLoans]);

  function startEdit(book) {
    setEditing(book);
    setForm({ title: book.title, author: book.author, category: book.category, isbn: book.isbn || "", totalCopies: book.total_copies });
    setNotice("");
  }

  function startAdd() {
    setEditing("new");
    setForm(emptyBook);
    setNotice("");
  }

  async function saveBook(event) {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      await api(editing === "new" ? "/books" : `/books/${editing.id}`, {
        method: editing === "new" ? "POST" : "PUT",
        body: { ...form, totalCopies: Number(form.totalCopies) }
      });
      setEditing(null);
      setNotice(editing === "new" ? "Book added to the collection." : "Book details updated.");
      load();
    } catch (requestError) {
      setNotice(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteBook(book) {
    if (!window.confirm(`Delete “${book.title}” from the collection? This cannot be undone.`)) return;
    setNotice("");
    try {
      await api(`/books/${book.id}`, { method: "DELETE" });
      setNotice("Book removed from the collection.");
      load();
    } catch (requestError) {
      setNotice(requestError.message);
    }
  }

  async function borrow(book) {
    setNotice("");
    try {
      await api("/loans", { method: "POST", body: { bookId: book.id } });
      setNotice(`You borrowed “${book.title}”. It is due in 14 days.`);
      load();
      await loadLoans();
    } catch (requestError) {
      setNotice(requestError.message);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div><span className="eyebrow">THE COLLECTION</span><h1>Books for every curious mind.</h1><p className="muted">Find a familiar favorite or something entirely new.</p></div>
        {user?.role === "admin" && <button className="button button-dark" onClick={startAdd}>＋ Add a book</button>}
      </section>

      <section className="panel">
        <div className="toolbar">
          <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search books" placeholder="Search title, author or category…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
          <span className="result-count">{pagination.total} titles</span>
        </div>
        {loansError && <ErrorState error={loansError} onRetry={loadLoans} />}
        {notice && <div className={`notice ${notice.startsWith("You borrowed") || notice.includes("added") || notice.includes("updated") || notice.includes("removed") ? "notice-success" : "notice-error"}`} role="status">{notice}</div>}
        {editing && (
          <form className="edit-book-form" onSubmit={saveBook}>
            <div className="section-heading"><h2>{editing === "new" ? "Add a book" : "Edit book details"}</h2><button className="text-button" type="button" onClick={() => setEditing(null)}>Cancel</button></div>
            <div className="form-grid">
              <label>Title<input required maxLength="200" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label>Author<input required maxLength="150" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></label>
              <label>Category<input required maxLength="100" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
              <label>ISBN <span className="optional">(optional)</span><input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} /></label>
              <label>Total copies<input type="number" min="0" max="10000" required value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} /></label>
            </div>
            <button className="button button-dark" disabled={saving}>{saving ? "Saving…" : "Save book"}</button>
          </form>
        )}
        {loading ? <LoadingState message="Finding your next read…" /> : error ? <ErrorState error={error} onRetry={load} /> : books.length ? (
          <>
            <div className="table-wrap">
              <table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Availability</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>{books.map((book) => (
                  <tr key={book.id}><td><div className="book-title-cell"><span className="mini-cover">{book.title.charAt(0)}</span><div><strong>{book.title}</strong>{Boolean(book.has_content) && <span className="digital-badge">In-app reader</span>}</div></div></td><td>{book.author}</td><td><span className="category-chip">{book.category}</span></td><td><span className={book.available_copies ? "availability" : "availability unavailable"}>{book.available_copies} of {book.total_copies} available</span></td><td className="actions-cell">
                    {user?.role === "admin" ? <><button className="text-button" onClick={() => startEdit(book)}>Edit</button><button className="text-button danger-text" onClick={() => deleteBook(book)}>Delete</button></> : user?.role === "member" && book.has_content && activeLoans[book.id] ? <Link className="button button-small button-outline" to={`/reader/${activeLoans[book.id]}`}>Open book</Link> : user?.role === "member" && <button className="button button-small button-dark" disabled={!book.available_copies || (book.has_content && loansLoading)} onClick={() => borrow(book)}>{book.has_content && loansLoading ? "Checking loan…" : book.available_copies ? "Borrow" : "Unavailable"}</button>}
                  </td></tr>
                ))}</tbody>
              </table>
            </div>
            <div className="pagination"><span>Page {pagination.page} of {Math.max(pagination.pages, 1)}</span><div><button className="button button-outline button-small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><button className="button button-outline button-small" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
          </>
        ) : <EmptyState>No books match your search. Try another title or author.</EmptyState>}
      </section>
    </main>
  );
}
