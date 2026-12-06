import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-art">
        <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Make room<br />for <em>new worlds.</em></h1>
        <p>Join your neighborhood library, wherever you are.</p>
        <div className="book-stack"><span /><span /><span /><span /><span /></div>
      </div>
      <section className="auth-card">
        <span className="eyebrow">JOIN THE LIBRARY</span>
        <h2>Create your account</h2>
        <p className="muted">Borrow books and keep track of what you love.</p>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="form-stack" onSubmit={submit}>
          <label>Your name<input autoComplete="name" required minLength="2" maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<input type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>At least 8 characters.</small></label>
          <button className="button button-dark button-wide" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="auth-foot">Already a member? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
