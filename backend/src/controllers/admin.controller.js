import { pool } from "../config/db.js";
import { httpError } from "../middlewares/error.js";
import { requiredFields, toBool, toInt, toPositiveInt } from "../validators/common.js";
import { bumpCatalogVersion, clearCatalogCache, invalidateCatalog } from "../services/catalogService.js";

function ok(res, data = { ok: true }) { return res.json(data); }

function toOfferPrice(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw httpError(400, "Invalid field: precio_oferta");
  return n;
}


export async function listBrands(_req, res, next) {
  try { const [rows] = await pool.query("SELECT * FROM marcas ORDER BY nombre"); res.json(rows); } catch (e) { next(e); }
}
export async function createBrand(req, res, next) {
  try {
    requiredFields(req.body, ["nombre"]);
    const { nombre, logo_url = null, imagen_url = null } = req.body;
    const [r] = await pool.query("INSERT INTO marcas (nombre,logo_url,imagen_url) VALUES (?,?,?)", [nombre, logo_url, imagen_url]);
    await invalidateCatalog();
    ok(res, { id: r.insertId });
  } catch (e) { next(e); }
}
export async function updateBrand(req, res, next) {
  try {
    const id = toInt(req.params.id, "id"); requiredFields(req.body, ["nombre"]);
    const { nombre, logo_url = null, imagen_url = null } = req.body;
    const [r] = await pool.query("UPDATE marcas SET nombre=?,logo_url=?,imagen_url=? WHERE id=?", [nombre, logo_url, imagen_url, id]);
    if (!r.affectedRows) throw httpError(404, "Brand not found");
    await invalidateCatalog();
    ok(res);
  } catch (e) { next(e); }
}
export async function deleteBrand(req, res, next) {
  try { const id = toInt(req.params.id, "id"); const [r] = await pool.query("DELETE FROM marcas WHERE id=?", [id]); if (!r.affectedRows) throw httpError(404, "Brand not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e.status ? e : { ...e, status: 409, message: "Brand in use" }); }
}

export async function listTypes(_req, res, next) {
  try { const [rows] = await pool.query("SELECT * FROM tipos ORDER BY nombre"); res.json(rows); } catch (e) { next(e); }
}
export async function createType(req, res, next) {
  try { requiredFields(req.body, ["nombre"]); const [r] = await pool.query("INSERT INTO tipos (nombre) VALUES (?)", [req.body.nombre]); await invalidateCatalog(); ok(res, { id: r.insertId }); }
  catch (e) { next(e); }
}
export async function updateType(req, res, next) {
  try { const id = toInt(req.params.id, "id"); requiredFields(req.body, ["nombre"]); const [r] = await pool.query("UPDATE tipos SET nombre=? WHERE id=?", [req.body.nombre, id]); if (!r.affectedRows) throw httpError(404, "Type not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e); }
}
export async function deleteType(req, res, next) {
  try { const id = toInt(req.params.id, "id"); const [r] = await pool.query("DELETE FROM tipos WHERE id=?", [id]); if (!r.affectedRows) throw httpError(404, "Type not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e.status ? e : { ...e, status: 409, message: "Type in use" }); }
}

export async function listProducts(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, m.nombre AS marca_nombre, t.nombre AS tipo_nombre,
        (SELECT CASE WHEN EXISTS (SELECT 1 FROM variantes v WHERE v.producto_id=p.id AND v.disponible=1) THEN 1 ELSE 0 END) AS disponible
       FROM productos p JOIN marcas m ON m.id=p.marca_id JOIN tipos t ON t.id=p.tipo_id
       ORDER BY p.created_at DESC, p.id DESC`);
    res.json(rows);
  } catch (e) { next(e); }
}
export async function createProduct(req, res, next) {
  try {
    requiredFields(req.body, ["nombre", "precio", "marca_id", "tipo_id"]);
    const { nombre, descripcion = null, precio, precio_oferta, marca_id, tipo_id, activo = 1 } = req.body;
    const [r] = await pool.query(
      "INSERT INTO productos (nombre,descripcion,precio,precio_oferta,marca_id,tipo_id,activo) VALUES (?,?,?,?,?,?,?)",
      [nombre, descripcion, Number(precio), toOfferPrice(precio_oferta), toInt(marca_id, "marca_id"), toInt(tipo_id, "tipo_id"), activo ? 1 : 0]
    );
    await invalidateCatalog();
    ok(res, { id: r.insertId });
  } catch (e) { next(e); }
}
export async function createProductBundle(req, res, next) {
  let conn;
  try {
    requiredFields(req.body, ["nombre", "precio", "marca_id", "tipo_id", "variantes"]);
    const { nombre, descripcion = null, precio, precio_oferta, marca_id, tipo_id, activo = 1, variantes } = req.body;
    if (!Array.isArray(variantes) || !variantes.length) throw httpError(400, "Missing field: variantes");
    for (const v of variantes) {
      requiredFields(v, ["color"]);
      if (v.imagenes !== undefined && !Array.isArray(v.imagenes)) throw httpError(400, "Invalid field: imagenes");
      for (const img of v.imagenes || []) requiredFields(img, ["url"]);
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();
    const [r] = await conn.query(
      "INSERT INTO productos (nombre,descripcion,precio,precio_oferta,marca_id,tipo_id,activo) VALUES (?,?,?,?,?,?,?)",
      [nombre, descripcion, Number(precio), toOfferPrice(precio_oferta), toInt(marca_id, "marca_id"), toInt(tipo_id, "tipo_id"), activo ? 1 : 0]
    );
    const productId = r.insertId;
    for (const v of variantes) {
      const [vr] = await conn.query(
        "INSERT INTO variantes (producto_id,color,disponible,activo) VALUES (?,?,?,?)",
        [productId, v.color, toBool(v.disponible ?? 1), toBool(v.activo ?? 1)]
      );
      for (const img of v.imagenes || []) {
        await conn.query(
          "INSERT INTO imagenes (variante_id,url,orden) VALUES (?,?,?)",
          [vr.insertId, img.url, toPositiveInt(img.orden ?? 0, "orden")]
        );
      }
    }
    await bumpCatalogVersion(conn);
    await conn.commit();
    clearCatalogCache();
    ok(res, { id: productId });
  } catch (e) {
    if (conn) await conn.rollback().catch(() => {});
    next(e);
  } finally {
    conn?.release();
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = toInt(req.params.id, "id"); requiredFields(req.body, ["nombre", "precio", "marca_id", "tipo_id"]);
    const { nombre, descripcion = null, precio, precio_oferta, marca_id, tipo_id, activo = 1 } = req.body;
    const [r] = await pool.query(
      "UPDATE productos SET nombre=?,descripcion=?,precio=?,precio_oferta=?,marca_id=?,tipo_id=?,activo=? WHERE id=?",
      [nombre, descripcion, Number(precio), toOfferPrice(precio_oferta), toInt(marca_id, "marca_id"), toInt(tipo_id, "tipo_id"), activo ? 1 : 0, id]
    );
    if (!r.affectedRows) throw httpError(404, "Product not found");
    await invalidateCatalog();
    ok(res);
  } catch (e) { next(e); }
}
export async function deleteProduct(req, res, next) {
  try { const id = toInt(req.params.id, "id"); const [r] = await pool.query("DELETE FROM productos WHERE id=?", [id]); if (!r.affectedRows) throw httpError(404, "Product not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e); }
}

export async function listVariants(req, res, next) {
  try {
    const productId = toInt(req.params.id, "id");
    const [variants] = await pool.query("SELECT * FROM variantes WHERE producto_id=? ORDER BY id", [productId]);
    const ids = variants.map(v => v.id);
    let images = [];
    if (ids.length) {
      const [rows] = await pool.query(`SELECT * FROM imagenes WHERE variante_id IN (${ids.map(()=>"?").join(",")}) ORDER BY orden,id`, ids);
      images = rows;
    }
    res.json(variants.map(v => ({ ...v, imagenes: images.filter(i => i.variante_id === v.id) })));
  } catch (e) { next(e); }
}
export async function createVariant(req, res, next) {
  try {
    const productId = toInt(req.params.id, "id"); requiredFields(req.body, ["color"]);
    const { color, disponible = 1, activo = 1 } = req.body;
    const [r] = await pool.query("INSERT INTO variantes (producto_id,color,disponible,activo) VALUES (?,?,?,?)", [productId, color, toBool(disponible), toBool(activo)]);
    await invalidateCatalog();
    ok(res, { id: r.insertId });
  } catch (e) { next(e); }
}
export async function updateVariant(req, res, next) {
  try {
    const id = toInt(req.params.id, "id"); requiredFields(req.body, ["color"]);
    const { color, disponible = 1, activo = 1 } = req.body;
    const [r] = await pool.query("UPDATE variantes SET color=?,disponible=?,activo=? WHERE id=?", [color, toBool(disponible), toBool(activo), id]);
    if (!r.affectedRows) throw httpError(404, "Variant not found");
    await invalidateCatalog();
    ok(res);
  } catch (e) { next(e); }
}
export async function deleteVariant(req, res, next) {
  try { const id = toInt(req.params.id, "id"); const [r] = await pool.query("DELETE FROM variantes WHERE id=?", [id]); if (!r.affectedRows) throw httpError(404, "Variant not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e); }
}

export async function addImage(req, res, next) {
  try {
    const varianteId = toInt(req.params.id, "id"); requiredFields(req.body, ["url"]);
    const { url, orden = 0 } = req.body;
    const [r] = await pool.query("INSERT INTO imagenes (variante_id,url,orden) VALUES (?,?,?)", [varianteId, url, toPositiveInt(orden, "orden")]);
    await invalidateCatalog();
    ok(res, { id: r.insertId });
  } catch (e) { next(e); }
}
export async function updateImage(req, res, next) {
  try {
    const id = toInt(req.params.id, "id"); requiredFields(req.body, ["url"]);
    const { url, orden = 0 } = req.body;
    const [r] = await pool.query("UPDATE imagenes SET url=?,orden=? WHERE id=?", [url, toPositiveInt(orden, "orden"), id]);
    if (!r.affectedRows) throw httpError(404, "Image not found");
    await invalidateCatalog();
    ok(res);
  } catch (e) { next(e); }
}
export async function deleteImage(req, res, next) {
  try { const id = toInt(req.params.id, "id"); const [r] = await pool.query("DELETE FROM imagenes WHERE id=?", [id]); if (!r.affectedRows) throw httpError(404, "Image not found"); await invalidateCatalog(); ok(res); }
  catch (e) { next(e); }
}
