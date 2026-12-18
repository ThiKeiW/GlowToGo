import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import { api } from "../api/client.js";

const emptyProduct = { nombre: "", descripcion: "", precio: "", marca_id: "", tipo_id: "", activo: 1 };
const emptyVariant = { color: "Unico", disponible: 1, imageUrl: "" };
const emptyBrand = { nombre: "", logo_url: "", imagen_url: "" };

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="row modal-head"><h3>{title}</h3><button className="btn ghost" type="button" onClick={onClose}>Cerrar</button></div>
        {children}
      </div>
    </div>
  );
}

export default function Admin() {
  const { admin, loading, logout } = useAdminAuth();
  const [brands, setBrands] = useState([]);
  const [types, setTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [variants, setVariants] = useState([]);
  const [variantForm, setVariantForm] = useState(emptyVariant);
  const [msg, setMsg] = useState("");
  const [confirmState, setConfirmState] = useState(null);
  const [brandModal, setBrandModal] = useState(false);
  const [typeModal, setTypeModal] = useState(false);
  const [imageModal, setImageModal] = useState(null);
  const [brandForm, setBrandForm] = useState(emptyBrand);
  const [typeName, setTypeName] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function loadAll() {
    const [b, t, p] = await Promise.all([api.get("/admin/brands"), api.get("/admin/types"), api.get("/admin/products")]);
    setBrands(b); setTypes(t); setProducts(p);
  }
  useEffect(() => { if (admin) loadAll().catch((e) => setMsg(e.message)); }, [admin]);

  async function loadVariants(productId) {
    const v = await api.get(`/admin/products/${productId}/variants`);
    setVariants(v);
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyProduct);
    setVariants([]);
    setVariantForm(emptyVariant);
  }

  async function saveProduct(e) {
    e.preventDefault(); setMsg("");
    try {
      const payload = { ...form, precio: Number(form.precio), marca_id: Number(form.marca_id), tipo_id: Number(form.tipo_id) };
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        await Promise.all(variants.map((v) => saveVariantUpdate(v)));
        await loadAll();
        resetForm();
        setMsg("Producto actualizado.");
      } else {
        const r = await api.post("/admin/products", payload);
        const vr = await api.post(`/admin/products/${r.id}/variants`, { color: variantForm.color || "Unico", disponible: Number(variantForm.disponible), activo: 1 });
        if (variantForm.imageUrl.trim()) {
          await api.post(`/admin/variants/${vr.id}/images`, { url: variantForm.imageUrl.trim(), orden: 0 });
        }
        await loadAll();
        resetForm();
        setMsg("Producto creado.");
      }
    } catch (err) { setMsg(err.message); }
  }

  function editProduct(p) {
    setMsg("");
    setEditingId(p.id);
    setForm({ nombre: p.nombre, descripcion: p.descripcion || "", precio: p.precio, marca_id: p.marca_id, tipo_id: p.tipo_id, activo: p.activo });
    setVariantForm(emptyVariant);
    loadVariants(p.id).catch((e) => setMsg(e.message));
  }

  function askRemoveProduct(p) {
    setConfirmState({
      title: "Eliminar producto",
      message: `Se eliminara "${p.nombre}" y sus variantes/imagenes. Esta accion no se puede deshacer.`,
      action: async () => {
        await api.del(`/admin/products/${p.id}`);
        if (editingId === p.id) resetForm();
        await loadAll();
        setMsg("Producto eliminado.");
      },
    });
  }

  async function saveVariant(e) {
    e.preventDefault(); if (!editingId) return;
    try {
      await api.post(`/admin/products/${editingId}/variants`, { color: variantForm.color || "Unico", disponible: Number(variantForm.disponible), activo: 1 });
      setVariantForm(emptyVariant);
      await loadVariants(editingId);
    } catch (err) { setMsg(err.message); }
  }

  function askRemoveVariant(v) {
    setConfirmState({
      title: "Eliminar variante",
      message: `Se eliminara la variante "${v.color}". Esta accion no se puede deshacer.`,
      action: async () => { await api.del(`/admin/variants/${v.id}`); await loadVariants(editingId); setMsg("Variante eliminada."); },
    });
  }

  async function saveVariantUpdate(v) {
    await api.put(`/admin/variants/${v.id}`, { color: v.color, disponible: Number(v.disponible), activo: v.activo ? 1 : 0 });
  }

  function openImageModal(variantId) { setImageUrl(""); setImageModal({ variantId }); }
  async function submitImage(e) {
    e.preventDefault();
    try {
      await api.post(`/admin/variants/${imageModal.variantId}/images`, { url: imageUrl.trim(), orden: 0 });
      setImageModal(null); setImageUrl("");
      await loadVariants(editingId);
    } catch (err) { setMsg(err.message); }
  }

  function askRemoveImage(img) {
    setConfirmState({
      title: "Eliminar imagen",
      message: "Se eliminara esta imagen de la variante.",
      action: async () => { await api.del(`/admin/images/${img.id}`); await loadVariants(editingId); },
    });
  }

  async function submitBrand(e) {
    e.preventDefault();
    try {
      await api.post("/admin/brands", { ...brandForm, nombre: brandForm.nombre.trim() });
      setBrandModal(false); setBrandForm(emptyBrand); await loadAll(); setMsg("Marca creada.");
    } catch (err) { setMsg(err.message); }
  }
  async function submitType(e) {
    e.preventDefault();
    try {
      await api.post("/admin/types", { nombre: typeName.trim() });
      setTypeModal(false); setTypeName(""); await loadAll(); setMsg("Tipo creado.");
    } catch (err) { setMsg(err.message); }
  }

  async function runConfirm() {
    if (!confirmState) return;
    try { await confirmState.action(); }
    catch (err) { setMsg(err.message); }
    finally { setConfirmState(null); }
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
          <div className="row gap">
            <button className="btn ghost" type="button" onClick={() => { setBrandForm(emptyBrand); setBrandModal(true); }}>+ Marca</button>
            <button className="btn ghost" type="button" onClick={() => { setTypeName(""); setTypeModal(true); }}>+ Tipo</button>
          </div>
        </div>
        <form className="form grid2" onSubmit={saveProduct}>
          <label>Nombre<input value={form.nombre} onChange={(e)=>setForm({...form,nombre:e.target.value})} required /></label>
          <label>Precio<input type="number" step="0.01" min="0" value={form.precio} onChange={(e)=>setForm({...form,precio:e.target.value})} required /></label>
          <label>Marca<select value={form.marca_id} onChange={(e)=>setForm({...form,marca_id:e.target.value})} required>
            <option value="">Seleccionar</option>{brands.map(b=><option key={b.id} value={b.id}>{b.nombre}</option>)}
          </select></label>
          <label>Tipo<select value={form.tipo_id} onChange={(e)=>setForm({...form,tipo_id:e.target.value})} required>
            <option value="">Seleccionar</option>{types.map(t=><option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select></label>
          <label className="full">Descripcion<textarea value={form.descripcion} onChange={(e)=>setForm({...form,descripcion:e.target.value})} /></label>

          {!editingId && (
            <div className="full variant-box">
              <p className="label">Variante inicial (obligatoria)</p>
              <div className="grid2">
                <label>Nombre de variante<input value={variantForm.color} onChange={(e)=>setVariantForm({...variantForm,color:e.target.value})} placeholder="Ej: Rosa Nude o Unico" required /></label>
                <label>Disponibilidad<select value={variantForm.disponible} onChange={(e)=>setVariantForm({...variantForm,disponible:Number(e.target.value)})}>
                  <option value={1}>Disponible</option><option value={0}>No disponible</option>
                </select></label>
                <label className="full">URL de imagen (principal)<input value={variantForm.imageUrl} onChange={(e)=>setVariantForm({...variantForm,imageUrl:e.target.value})} placeholder="https://..." required /></label>
              </div>
              <p className="muted small">La primera imagen se usa como portada en el catalogo.</p>
            </div>
          )}

          <div className="row gap full">
            <button className="btn" type="submit">{editingId ? "Guardar cambios" : "Crear producto"}</button>
            {editingId && <button type="button" className="btn ghost" onClick={resetForm}>Cancelar</button>}
          </div>
        </form>
      </section>

      {editingId && (
        <section className="card">
          <h2>Variantes / disponibilidad / imagenes</h2>
          <form className="row gap" onSubmit={saveVariant}>
            <input placeholder="Nombre de variante (ej: Unico)" value={variantForm.color} onChange={(e)=>setVariantForm({...variantForm,color:e.target.value})} required />
            <select value={variantForm.disponible} onChange={(e)=>setVariantForm({...variantForm,disponible:Number(e.target.value)})}>
              <option value={1}>Disponible</option><option value={0}>No disponible</option>
            </select>
            <button className="btn" type="submit">Agregar variante</button>
          </form>
          <p className="muted small">Puedes renombrar la variante original (por ejemplo, “Unico”) cuando agregues otras. Guarda con “Guardar cambios”.</p>
          <div className="variant-admin-list">
            {variants.map((v) => (
              <div key={v.id} className="variant-admin">
                <div className="row gap">
                  <input className="variant-name-input" value={v.color} onChange={(e)=>setVariants(variants.map(x=>x.id===v.id?{...x,color:e.target.value}:x))} placeholder="Nombre de variante" />
                  <label className="inline-availability">Disponibilidad
                    <select value={v.disponible ? 1 : 0} onChange={(e)=>setVariants(variants.map(x=>x.id===v.id?{...x,disponible:Number(e.target.value)}:x))}>
                      <option value={1}>Disponible</option><option value={0}>No disponible</option>
                    </select>
                  </label>
                  <button className="btn ghost" type="button" onClick={()=>openImageModal(v.id)}>+ Imagen URL</button>
                  <button className="btn danger" type="button" onClick={()=>askRemoveVariant(v)}>Eliminar</button>
                </div>
                <div className="thumbs">
                  {v.imagenes?.map(img => (
                    <div key={img.id} className="thumb-admin">
                      <img src={img.url} alt="" loading="lazy" />
                      <button type="button" onClick={()=>askRemoveImage(img)}>x</button>
                    </div>
                  ))}
                  {!v.imagenes?.length && <span className="muted small">Sin imagen</span>}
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
            <thead><tr><th>Nombre</th><th>Marca</th><th>Tipo</th><th>Precio</th><th>Disponible</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td><td>{p.marca_nombre}</td><td>{p.tipo_nombre}</td><td>S/ {Number(p.precio).toFixed(2)}</td><td>{Number(p.disponible) === 1 ? "Disponible" : "No disponible"}</td>
                  <td className="row gap">
                    <button className="btn ghost" type="button" onClick={()=>editProduct(p)}>Editar</button>
                    <button className="btn danger" type="button" onClick={()=>askRemoveProduct(p)}>Borrar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {confirmState && (
        <Modal title={confirmState.title} onClose={() => setConfirmState(null)}>
          <p>{confirmState.message}</p>
          <div className="row gap" style={{justifyContent:"flex-end", marginTop:16}}>
            <button className="btn ghost" type="button" onClick={() => setConfirmState(null)}>Cancelar</button>
            <button className="btn danger" type="button" onClick={runConfirm}>Eliminar</button>
          </div>
        </Modal>
      )}

      {brandModal && (
        <Modal title="Nueva marca" onClose={() => setBrandModal(false)}>
          <form className="form" onSubmit={submitBrand}>
            <label>Nombre<input value={brandForm.nombre} onChange={(e)=>setBrandForm({...brandForm,nombre:e.target.value})} required /></label>
            <label>Logo URL<input value={brandForm.logo_url} onChange={(e)=>setBrandForm({...brandForm,logo_url:e.target.value})} placeholder="https://..." /></label>
            <label>Portada URL<input value={brandForm.imagen_url} onChange={(e)=>setBrandForm({...brandForm,imagen_url:e.target.value})} placeholder="https://..." /></label>
            <div className="row gap" style={{justifyContent:"flex-end"}}><button type="button" className="btn ghost" onClick={()=>setBrandModal(false)}>Cancelar</button><button className="btn" type="submit">Guardar marca</button></div>
          </form>
        </Modal>
      )}

      {typeModal && (
        <Modal title="Nuevo tipo" onClose={() => setTypeModal(false)}>
          <form className="form" onSubmit={submitType}>
            <label>Nombre<input value={typeName} onChange={(e)=>setTypeName(e.target.value)} required /></label>
            <div className="row gap" style={{justifyContent:"flex-end"}}><button type="button" className="btn ghost" onClick={()=>setTypeModal(false)}>Cancelar</button><button className="btn" type="submit">Guardar tipo</button></div>
          </form>
        </Modal>
      )}

      {imageModal && (
        <Modal title="Agregar imagen" onClose={() => setImageModal(null)}>
          <form className="form" onSubmit={submitImage}>
            <label>URL de imagen<input value={imageUrl} onChange={(e)=>setImageUrl(e.target.value)} placeholder="https://..." required /></label>
            <div className="row gap" style={{justifyContent:"flex-end"}}><button type="button" className="btn ghost" onClick={()=>setImageModal(null)}>Cancelar</button><button className="btn" type="submit">Agregar</button></div>
          </form>
        </Modal>
      )}
    </main>
  );
}
