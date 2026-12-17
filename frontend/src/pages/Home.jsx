import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";

const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";
const GAP = 18;

function perViewFor(w) { return w >= 900 ? 3 : w >= 600 ? 2 : 1; }

export default function Home() {
  const [brands, setBrands] = useState([]);
  const [perView, setPerView] = useState(3);
  const [page, setPage] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => { api.get("/brands").then(setBrands).catch(() => setBrands([])); }, []);

  useEffect(() => {
    const onResize = () => {
      const pv = perViewFor(window.innerWidth);
      setPerView(pv);
      setPage(0);
      trackRef.current?.scrollTo({ left: 0 });
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const pages = Math.max(1, Math.ceil(brands.length / perView));

  function scrollToPage(i) {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.min(Math.max(i, 0), pages - 1);
    const cardW = (track.clientWidth - GAP * (perView - 1)) / perView;
    track.scrollTo({ left: target * perView * (cardW + GAP), behavior: "smooth" });
    setPage(target);
  }

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const cardW = (track.clientWidth - GAP * (perView - 1)) / perView;
    const idx = Math.round(track.scrollLeft / (cardW + GAP) / perView);
    setPage(Math.min(Math.max(idx, 0), pages - 1));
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
            <button type="button" className="brand-nav prev" onClick={() => scrollToPage(page - 1)} disabled={page <= 0} aria-label="Marcas anteriores">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <div className="brand-track" ref={trackRef} onScroll={onScroll}>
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
            <button type="button" className="brand-nav next" onClick={() => scrollToPage(page + 1)} disabled={page >= pages - 1} aria-label="Marcas siguientes">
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
