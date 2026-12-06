import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { ErrorState, LoadingState } from "../components/PageState.jsx";

export default function ReaderPage() {
  const { loanId } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api(`/loans/${loanId}/read`)
      .then(({ data }) => setBook(data))
      .catch(setError);
  }, [loanId]);

  if (error) return <main className="page-shell"><ErrorState error={error} /></main>;
  if (!book) return <main className="page-shell"><LoadingState message="Opening your book…" /></main>;

  return (
    <main className="reader-shell">
      <Link to="/loans" className="back-link">← Back to my loans</Link>
      <header className="reader-heading">
        <span className="eyebrow">COMMONPLACE ORIGINAL · DIGITAL EDITION</span>
        <h1>{book.book.title}</h1>
        <p>By {book.book.author}</p>
        <nav className="reader-contents" aria-label="Table of contents">
          <strong>In this book</strong>
          {book.chapters.map((chapter, index) => (
            <a key={chapter.title} href={`#chapter-${index + 1}`}>{chapter.title}</a>
          ))}
        </nav>
      </header>
      <article className="reader-content">
        {book.chapters.map((chapter, index) => (
          <section className="reader-chapter" id={`chapter-${index + 1}`} key={chapter.title}>
            <span className="eyebrow">CHAPTER {index + 1}</span>
            <h2>{chapter.title.replace(/^\d+\.\s*/, "")}</h2>
            {chapter.paragraphs.map((paragraph, paragraphIndex) => (
              <p key={paragraphIndex}>{paragraph}</p>
            ))}
          </section>
        ))}
        <aside className="reader-disclaimer">
          These original chapters provide general financial education, not personalized financial, investment, tax, or legal advice. Rules and circumstances vary; seek qualified local guidance when appropriate.
        </aside>
      </article>
    </main>
  );
}
