import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./components/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import BooksPage from "./pages/BooksPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import LoansPage from "./pages/LoansPage.jsx";
import MemberDetailPage from "./pages/MemberDetailPage.jsx";
import MembersPage from "./pages/MembersPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ReaderPage from "./pages/ReaderPage.jsx";

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading your library…</div>;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="/books" element={<BooksPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/reader/:loanId" element={<ReaderPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/members" element={<MembersPage />} />
          <Route path="/members/:id" element={<MemberDetailPage />} />
        </Route>
        <Route path="*" element={<main className="page-shell"><h1>Page not found</h1></main>} />
      </Routes>
      <footer className="site-footer"><span>Commonplace Library</span><span>Make time for a good story.</span></footer>
    </>
  );
}
