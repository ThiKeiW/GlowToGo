import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import { api } from "../api/client.js";

const emptyProduct = { nombre: "", descripcion: "", precio: "", marca_id: "", tipo_id: "", activo: 1 };

export default function Admin() {
  const { admin, loading, logout } = useAdminAuth();
  const [brands, setBrands] = useState([]);
  const [types, setTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [variants, setVariants] = useState([]);
  const [variantForm, setVariantForm] = useState({ color: "", stock: 0 });
  const [msg, setMsg] = useState("");

  async function loadAll() {
    const [b, t, p] = await Promise.all([api.get("/admin/brands"), api.get("/admin/types"), api.get("/admin/products")]);
    setBrands(b); setTypes(t); setProducts(p);
  }
  useEffect(() => { if (admin) loadAll().catch((e) => setMsg(e.message)); }, [admin]);

  async function loadVariants(productId) {
    const v = await api.get(`/admin/products/${productId}/variants`);
    setVariants(v);
  }

  async function saveProduct(e) {
    e.preventDefault(); setMsg("");
    const payload = { ...form, precio: Number(form.precio), marca_id: Number(form.marca_id), tipo_id: Number(form.tipo_id) };
    if (editingId) await api.put(`/admin/products/${editingId}`, payload);
    else { const r = await api.post("/admin/products", payload); setEditingId(r.id); }
    setForm(emptyProduct);
    await loadAll();
    if (editingId) await loadVariants(editingId);
    setMsg("Producto guardado.");
  }

  function editProduct(p) {
    setEditingId(p.id);
    setForm({ nombre: p.nombre, descripcion: p.descripcion || "", precio: p.precio, marca_id: p.marca_id, tipo_id: p.tipo_id, activo: p.activo });
    loadVariants(p.id).catch(() => {});
  }

  async function removeProduct(id) {
    if (!confirm("Eliminar producto?")) return;
    await api.del(`/admin/products/${id}`);
    if (editingId === id) { setEditingId(null); setVariants([]); setForm(emptyProduct); }
    await loadAll();
  }

  async function saveVariant(e) {
    e.preventDefault(); if (!editingId) return;
    await api.post(`/admin/products/${editingId}/variants`, { ...variantForm, stock: Number(variantForm.stock) });
    setVariantForm({ color: "", stock: 0 });
    await loadVariants(editingId);
  }
  async function removeVariant(id) { await api.del(`/admin/variants/${id}`); await loadVariants(editingId); }
  async function saveVariantStock(v) { await api.put(`/admin/variants/${v.id}`, { color: v.color, stock: Number(v.stock), activo: v.activo ? 1 : 0 }); await loadVariants(editingId); }
  async function addImage(variantId) {
    const url = prompt("URL de la imagen:");
    if (!url) return;
    await api.post(`/admin/variants/${variantId}/images`, { url, orden: 0 });
    await loadVariants(editingId);
  }
  async function removeImage(id) { await api.del(`/admin/images/${id}`); await loadVariants(editingId); }

  async function quickCreateBrand() {
    const nombre = prompt("Nombre de marca:"); if (!nombre) return;
    await api.post("/admin/brands", { nombre }); await loadAll();
  }
  async function quickCreateType() {
    const nombre = prompt("Nombre de tipo:"); if (!nombre) return;
    await api.post("/admin/types", { nombre }); await loadAll();
  }

  if (loading) return <main className="page"><p>Cargando...</p></main>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <main className="page admin">
      <header className="page-head row">
        <div><p className="eyebrow">GlowToGo</p><h1>Panel administrador</h1><p className="muted">Sesion: {admin.usuario}</p></div>
        <button className="btn ghost" onClick={logout}>Salir</button>
      </header>
      {msg && <p className="notice">{msg}</p>}

      <section className="card">
        <div className="row"><h2>{editingId ? `Editar producto #${editingId}` : "Nuevo producto"}</h2>
          <div className="row gap"><button className="btn ghost" type="button" onClick={quickCreateBrand}>+ Marca</button><button className="btn ghost" type="button" onClick={quickCreateType}>+ Tipo</button></div>
        </div>
        <form className="form grid2" onSubmit={saveProduct}>
          <label>Nombre<input value={form.nombre} onChange={(e)=>setForm({...form,nombre:e.target.value})} required /></label>
          <label>Precio<input type="number" step="0.01" value={form.precio} onChange={(e)=>setForm({...form,precio:e.target.value})} required /></label>
          <label>Marca<select value={form.marca_id} onChange={(e)=>setForm({...form,marca_id:e.target.value})} required>
            <option value="">Seleccionar</option>{brands.map(b=><option key={b.id} value={b.id}>{b.nombre}</option>)}
          </select></label>
          <label>Tipo<select value={form.tipo_id} onChange={(e)=>setForm({...form,tipo_id:e.target.value})} required>
            <option value="">Seleccionar</option>{types.map(t=><option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select></label>
          <label className="full">Descripcion<textarea value={form.descripcion} onChange={(e)=>setForm({...form,descripcion:e.target.value})} /></label>
          <div className="row gap full"><button className="btn" type="submit">Guardar</button>{editingId && <button type="button" className="btn ghost" onClick={()=>{setEditingId(null);setForm(emptyProduct);setVariants([]);}}>Cancelar</button>}</div>
        </form>
      </section>

      {editingId && (
        <section className="card">
          <h2>Variantes / stock / imagenes</h2>
          <form className="row gap" onSubmit={saveVariant}>
            <input placeholder="Color (o 'Unico')" value={variantForm.color} onChange={(e)=>setVariantForm({...variantForm,color:e.target.value})} required />
            <input type="number" min="0" placeholder="Stock" value={variantForm.stock} onChange={(e)=>setVariantForm({...variantForm,stock:e.target.value})} />
            <button className="btn" type="submit">Agregar variante</button>
          </form>
          <div className="variant-admin-list">
            {variants.map((v) => (
              <div key={v.id} className="variant-admin">
                <div className="row gap">
                  <strong>{v.color}</strong>
                  <input type="number" min="0" value={v.stock} onChange={(e)=>setVariants(variants.map(x=>x.id===v.id?{...x,stock:e.target.value}:x))} style={{width:90}} />
                  <button className="btn ghost" onClick={()=>saveVariantStock(v)}>Guardar stock</button>
                  <button className="btn ghost" onClick={()=>addImage(v.id)}>+ Imagen URL</button>
                  <button className="btn danger" onClick={()=>removeVariant(v.id)}>Eliminar</button>
                </div>
                <div className="thumbs">
                  {v.imagenes?.map(img => (
                    <div key={img.id} className="thumb-admin">
                      <img src={img.url} alt="" loading="lazy" />
                      <button onClick={()=>removeImage(img.id)}>x</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {!variants.length && <p className="muted">Agrega al menos una variante (usa "Unico" si no hay color).</p>}
          </div>
        </section>
      )}

      <section className="card">
        <h2>Productos</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Marca</th><th>Tipo</th><th>Precio</th><th>Stock</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td><td>{p.marca_nombre}</td><td>{p.tipo_nombre}</td><td>S/ {Number(p.precio).toFixed(2)}</td><td>{p.stock_total}</td>
                  <td className="row gap"><button className="btn ghost" onClick={()=>editProduct(p)}>Editar</button><button className="btn danger" onClick={()=>removeProduct(p.id)}>Borrar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
