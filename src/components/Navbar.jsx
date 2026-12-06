import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <header className="topbar">
      <div className="nav-inner">
        <NavLink className="brand" to="/">
          <span className="brand-mark">C</span>
          <span>Commonplace<span className="brand-sub">LIBRARY</span></span>
        </NavLink>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/books">Books</NavLink>
          {user?.role === "admin" && <NavLink to="/members">Members</NavLink>}
          {user && <NavLink to="/loans">My loans</NavLink>}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="user-name">{user.name}</span>
              <button className="button button-quiet button-small" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <NavLink className="button button-dark button-small" to="/login">Sign in</NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
