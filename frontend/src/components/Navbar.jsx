import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const LOGO_SRC = "/images/glowtogo-logo.jpg";

export default function Navbar() {
  const [logoOk, setLogoOk] = useState(true);

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link to="/" className="brand" aria-label="GlowToGo inicio">
          {logoOk && (
            <img
              className="brand-logo-round"
              src={LOGO_SRC}
              alt="GlowToGo"
              onError={() => setLogoOk(false)}
            />
          )}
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
