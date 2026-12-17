import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";

const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";

export default function Home() {
  const [brands, setBrands] = useState([]);
  useEffect(() => { api.get("/brands").then(setBrands).catch(() => setBrands([])); }, []);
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
        <div className="grid brands">
          {brands.map((b) => (
            <Link key={b.id} to={`/catalogo?marcaId=${b.id}`} className="card brand-card">
              <img src={b.imagen_url || placeholder} alt={b.nombre} loading="lazy" onError={(e) => { e.currentTarget.src = placeholder; }} />
              <div className="card-body">
                {b.logo_url && <img className="brand-logo" src={b.logo_url} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                <h3>{b.nombre}</h3>
                {b.texto && <p>{b.texto}</p>}
              </div>
            </Link>
          ))}
          {!brands.length && <p className="muted">Aun no hay marcas registradas.</p>}
        </div>
      </section>
    </main>
  );
}
