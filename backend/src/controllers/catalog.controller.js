import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import { httpError } from "../middlewares/error.js";
import { getCatalogVersion, getCatalogSnapshot } from "../services/catalogService.js";


export async function catalogVersion(_req, res, next) {
  try {
    res.set("Cache-Control", "no-store");
    res.json({ version: await getCatalogVersion() });
  } catch (err) { next(err); }
}

export async function catalogSnapshot(_req, res, next) {
  try {
    res.set("Cache-Control", "no-store");
    res.json(await getCatalogSnapshot());
  } catch (err) { next(err); }
}

export async function listBrands(_req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT id, nombre, logo_url, imagen_url FROM marcas ORDER BY nombre"
    );
    res.json(rows);
  } catch (err) { next(err); }
}

export async function listTypes(_req, res, next) {
  try {
    const [rows] = await pool.query("SELECT id, nombre FROM tipos ORDER BY nombre");
    res.json(rows);
  } catch (err) { next(err); }
}

export async function listProducts(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || env.catalogPageSize)));
    const offset = (page - 1) * pageSize;
    const search = (req.query.search || "").trim();
    const marcaId = req.query.marcaId ? Number(req.query.marcaId) : null;
    const tipoId = req.query.tipoId ? Number(req.query.tipoId) : null;

    const where = ["p.activo = 1"];
    const params = [];
    if (search) { where.push("p.nombre LIKE ?"); params.push(`%${search}%`); }
    if (marcaId) { where.push("p.marca_id = ?"); params.push(marcaId); }
    if (tipoId) { where.push("p.tipo_id = ?"); params.push(tipoId); }
    const whereSql = `WHERE ${where.join(" AND ")}`;

    const countSql = `SELECT COUNT(*) AS total FROM productos p ${whereSql}`;
    const [countRows] = await pool.query(countSql, params);
    const total = countRows[0].total;

    const sql = `
      SELECT p.id, p.nombre, p.descripcion, p.precio, p.precio_oferta, p.marca_id, m.nombre AS marca_nombre,
             p.tipo_id, t.nombre AS tipo_nombre,
             (SELECT i.url FROM variantes v JOIN imagenes i ON i.variante_id = v.id
              WHERE v.producto_id = p.id AND v.activo = 1 ORDER BY v.id, i.orden, i.id LIMIT 1) AS imagen_url,
              (SELECT CASE WHEN EXISTS (SELECT 1 FROM variantes v WHERE v.producto_id = p.id AND v.activo = 1 AND v.disponible = 1) THEN 1 ELSE 0 END) AS disponible
      FROM productos p
      JOIN marcas m ON m.id = p.marca_id
      JOIN tipos t ON t.id = p.tipo_id
      ${whereSql}
      ORDER BY p.created_at DESC, p.id DESC
      LIMIT ? OFFSET ?`;
    const [rows] = await pool.query(sql, [...params, pageSize, offset]);

    res.json({ items: rows, page, pageSize, total, totalPages: Math.ceil(total / pageSize) });
  } catch (err) { next(err); }
}

export async function getProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw httpError(400, "Invalid id");
    const [products] = await pool.query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.precio_oferta, p.marca_id, m.nombre AS marca_nombre,
              p.tipo_id, t.nombre AS tipo_nombre
       FROM productos p
       JOIN marcas m ON m.id = p.marca_id
       JOIN tipos t ON t.id = p.tipo_id
       WHERE p.id = ? AND p.activo = 1 LIMIT 1`,
      [id]
    );
    const product = products[0];
    if (!product) throw httpError(404, "Product not found");

    const [variants] = await pool.query(
      "SELECT id, color, disponible, activo FROM variantes WHERE producto_id = ? AND activo = 1 ORDER BY id",
      [id]
    );
    const variantIds = variants.map((v) => v.id);
    let images = [];
    if (variantIds.length) {
      const [imgRows] = await pool.query(
        `SELECT id, variante_id, url, orden FROM imagenes WHERE variante_id IN (${variantIds.map(() => "?").join(",")}) ORDER BY orden, id`,
        variantIds
      );
      images = imgRows;
    }
    const variantes = variants.map((v) => ({
      ...v,
      disponible: Boolean(v.disponible),
      imagenes: images.filter((i) => i.variante_id === v.id),
    }));

    res.json({ ...product, variantes });
  } catch (err) { next(err); }
}
