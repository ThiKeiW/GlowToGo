import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";

const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";

export default function Home() {
  const [brands, setBrands] = useState([]);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const trackRef = useRef(null);

  useEffect(() => { api.get("/brands").then(setBrands).catch(() => setBrands([])); }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const updateNav = () => {
      setCanPrev(track.scrollLeft > 2);
      setCanNext(track.scrollLeft < track.scrollWidth - track.clientWidth - 2);
    };
    updateNav();
    track.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    return () => {
      track.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, [brands]);

  function move(dir) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Cosmeticos, maquillaje y accesorios</p>
        <h1>GlowToGo</h1>
        <p>Descubre productos por marca y contactanos por WhatsApp.</p>
        <Link className="btn" to="/catalogo">Ver catalogo</Link>
      </header>
      <section>
        <h2>Marcas</h2>
        {brands.length ? (
          <div className="brand-carousel">
            <button type="button" className="brand-nav prev" onClick={() => move(-1)} disabled={!canPrev} aria-label="Marcas anteriores">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <div className="brand-track" ref={trackRef}>
              {brands.map((b) => (
                <div key={b.id} className="brand-slide">
                  <div className="brand-logo-top">
                    {b.logo_url ? (
                      <img src={b.logo_url} alt={b.nombre} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : (
                      <span>{b.nombre}</span>
                    )}
                  </div>
                  <Link className="brand-card" to={`/catalogo?marcaId=${b.id}`}>
                    <img className="brand-cover" src={b.imagen_url || placeholder} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = placeholder; }} />
                    <span className="brand-cta">Buscar</span>
                  </Link>
                </div>
              ))}
            </div>
            <button type="button" className="brand-nav next" onClick={() => move(1)} disabled={!canNext} aria-label="Marcas siguientes">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        ) : (
          <p className="muted">Aun no hay marcas registradas.</p>
        )}
      </section>
    </main>
  );
}
