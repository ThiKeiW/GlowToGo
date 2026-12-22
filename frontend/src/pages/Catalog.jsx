import { useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext.jsx";

const PAGE_SIZE = Number(import.meta.env.VITE_CATALOG_PAGE_SIZE || 12);
const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const { catalog, loading } = useCatalog();
  const restored = useRef(false);
  const search = params.get("search") || "";
  const marcaId = params.get("marcaId") || "";
  const tipoId = params.get("tipoId") || "";
  const requestedPage = Number(params.get("page") || 1);

  function update(key, value, resetPage = true) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.set("page", "1");
    setParams(next);
  }

  const products = catalog?.products || [];
  const brands = catalog?.brands || [];
  const types = catalog?.types || [];
  const searchText = normalize(search);
  const filtered = products.filter((p) => {
    if (searchText && !normalize(p.nombre).includes(searchText)) return false;
    if (marcaId && Number(p.marca_id) !== Number(marcaId)) return false;
    if (tipoId && Number(p.tipo_id) !== Number(tipoId)) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    const scrollY = location.state?.scrollY;
    if (!restored.current && !loading && scrollY) {
      restored.current = true;
      window.scrollTo(0, scrollY);
    }
  }, [loading, location.state]);

  return (
    <main className="page">
      <div className="page-head" />
      <div className="filters">
        <input placeholder="Buscar producto..." value={search} onChange={(e) => update("search", e.target.value)} />
        <select value={marcaId} onChange={(e) => update("marcaId", e.target.value)}>
          <option value="">Todas las marcas</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.nombre}</option>)}
        </select>
        <select value={tipoId} onChange={(e) => update("tipoId", e.target.value)}>
          <option value="">Todos los tipos</option>
          {types.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
      </div>
      {loading && <p className="muted">Cargando catalogo...</p>}
      <div className="grid products">
        {items.map((p) => (
          <Link
            key={p.id}
            to={`/producto/${p.id}`}
            state={{ from: `${location.pathname}${location.search}`, scrollY: window.scrollY }}
            className="card product-card"
          >
            <img src={p.imagen_url || placeholder} alt={p.nombre} loading="lazy" onError={(e) => { e.currentTarget.src = placeholder; }} />
            <div className="card-body">
              <p className="muted small">{p.marca_nombre} · {p.tipo_nombre}</p>
              <h3>{p.nombre}</h3>
              {Number(p.precio_oferta) > 0 ? (
                <>
                  <p className="price original">S/ {Number(p.precio).toFixed(2)}</p>
                  <p className="price offer">S/ {Number(p.precio_oferta).toFixed(2)}</p>
                </>
              ) : (
                <p className="price">S/ {Number(p.precio).toFixed(2)}</p>
              )}
              <p className="small">{Number(p.disponible) === 1 ? "Disponible" : "No disponible"}</p>
            </div>
          </Link>
        ))}
      </div>
      {!loading && !items.length && <p className="muted">No se encontraron productos.</p>}
      <div className="pager">
        <button disabled={page <= 1} onClick={() => update("page", String(page - 1), false)}>Anterior</button>
        <span>Pagina {page} de {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => update("page", String(page + 1), false)}>Siguiente</button>
      </div>
    </main>
  );
}
