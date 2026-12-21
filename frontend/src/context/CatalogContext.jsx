import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";

const Ctx = createContext(null);

export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const current = useRef(null);

  async function refresh(force = false) {
    try {
      const { version } = await api.get("/catalog/version");
      if (!force && current.current?.version === version) return current.current;
      const snapshot = await api.get("/catalog/snapshot");
      current.current = snapshot;
      setCatalog(snapshot);
      return snapshot;
    } finally {
      setLoading(false);
    }
  }

  async function invalidate() {
    current.current = null;
    setCatalog(null);
    await refresh(true);
  }

  useEffect(() => {
    refresh().catch(() => {});
    const onFocus = () => refresh().catch(() => {});
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  return <Ctx.Provider value={{ catalog, loading, refresh, invalidate }}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  return useContext(Ctx);
}
