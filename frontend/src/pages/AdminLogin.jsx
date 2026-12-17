import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";

export default function AdminLogin() {
  const { admin, loading, login } = useAdminAuth();
  const nav = useNavigate();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (loading) return <main className="page"><p>Cargando...</p></main>;
  if (admin) return <Navigate to="/admin" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try { await login(usuario, password); nav("/admin"); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="page admin-login">
      <form className="card form" onSubmit={onSubmit}>
        <p className="eyebrow">GlowToGo</p>
        <h1>Administrador</h1>
        <label>Usuario<input value={usuario} onChange={(e) => setUsuario(e.target.value)} required /></label>
        <label>Clave<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">Ingresar</button>
      </form>
    </main>
  );
}
