import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link to="/" className="brand" aria-label="GlowToGo inicio">
          <span className="brand-logo-slot" aria-hidden="true">GTG</span>
          <span className="brand-name">GlowToGo</span>
        </Link>
        <nav className="nav-links" aria-label="Principal">
          <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Inicio</NavLink>
          <NavLink to="/catalogo" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Catalogo</NavLink>
        </nav>
      </div>
    </header>
  );
}
