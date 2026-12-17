import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";

const PAGE_SIZE = Number(import.meta.env.VITE_CATALOG_PAGE_SIZE || 12);
const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [brands, setBrands] = useState([]);
  const [types, setTypes] = useState([]);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState(params.get("search") || "");
  const marcaId = params.get("marcaId") || "";
  const tipoId = params.get("tipoId") || "";
  const page = Number(params.get("page") || 1);

  useEffect(() => { api.get("/brands").then(setBrands).catch(() => {}); api.get("/types").then(setTypes).catch(() => {}); }, []);
  useEffect(() => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (marcaId) q.set("marcaId", marcaId);
    if (tipoId) q.set("tipoId", tipoId);
    q.set("page", String(page));
    q.set("pageSize", String(PAGE_SIZE));
    api.get(`/products?${q.toString()}`).then(setData).catch(() => setData({ items: [], page: 1, totalPages: 1, total: 0 }));
  }, [search, marcaId, tipoId, page]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.set("page", "1");
    setParams(next);
  }

  return (
    <main className="page">
      <header className="page-head">
        <div><p className="eyebrow"><Link to="/">Inicio</Link></p><h1>Catalogo</h1></div>
      </header>
      <div className="filters">
        <input placeholder="Buscar producto..." value={search} onChange={(e) => { setSearch(e.target.value); update("search", e.target.value); }} />
        <select value={marcaId} onChange={(e) => update("marcaId", e.target.value)}>
          <option value="">Todas las marcas</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.nombre}</option>)}
        </select>
        <select value={tipoId} onChange={(e) => update("tipoId", e.target.value)}>
          <option value="">Todos los tipos</option>
          {types.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
      </div>
      <div className="grid products">
        {data.items.map((p) => (
          <Link key={p.id} to={`/producto/${p.id}`} className="card product-card">
            <img src={p.imagen_url || placeholder} alt={p.nombre} loading="lazy" onError={(e) => { e.currentTarget.src = placeholder; }} />
            <div className="card-body">
              <p className="muted small">{p.marca_nombre} · {p.tipo_nombre}</p>
              <h3>{p.nombre}</h3>
              <p className="price">S/ {Number(p.precio).toFixed(2)}</p>
              <p className="small">{Number(p.stock_total) > 0 ? "Disponible" : "Agotado"}</p>
            </div>
          </Link>
        ))}
      </div>
      {!data.items.length && <p className="muted">No se encontraron productos.</p>}
      <div className="pager">
        <button disabled={page <= 1} onClick={() => update("page", String(page - 1))}>Anterior</button>
        <span>Pagina {data.page} de {data.totalPages || 1}</span>
        <button disabled={page >= (data.totalPages || 1)} onClick={() => update("page", String(page + 1))}>Siguiente</button>
      </div>
    </main>
  );
}
