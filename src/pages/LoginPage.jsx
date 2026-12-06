import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-art">
        <span className="eyebrow">A PLACE FOR EVERY STORY</span>
        <h1>Find your next<br /><em>favorite chapter.</em></h1>
        <p>A thoughtful collection, ready when you are.</p>
        <div className="book-stack"><span /><span /><span /><span /><span /></div>
      </div>
      <section className="auth-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in to your account</h2>
        <p className="muted">Pick up where your reading journey left off.</p>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="form-stack" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <button className="button button-dark button-wide" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="auth-foot">New to the library? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
