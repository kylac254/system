import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("library-token")) {
      setLoading(false);
      return;
    }
    api("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("library-token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const { data } = await api("/auth/login", { method: "POST", body: credentials });
    localStorage.setItem("library-token", data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const { data } = await api("/auth/register", { method: "POST", body: details });
    localStorage.setItem("library-token", data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem("library-token");
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
