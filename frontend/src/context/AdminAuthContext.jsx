import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client.js";

const Ctx = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me").then((d) => setAdmin(d.admin)).catch(() => setAdmin(null)).finally(() => setLoading(false));
  }, []);

  async function login(usuario, password) {
    const d = await api.post("/auth/login", { usuario, password });
    setAdmin(d.admin);
  }
  async function logout() {
    await api.post("/auth/logout", {});
    setAdmin(null);
  }

  return <Ctx.Provider value={{ admin, loading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAdminAuth() {
  return useContext(Ctx);
}
