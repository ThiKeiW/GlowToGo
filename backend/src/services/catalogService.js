import { pool } from "../config/db.js";

const SNAPSHOT_LIMIT = 200;

let cachedSnapshot = null;
let cachedVersion = null;
let inFlight = null;

export function clearCatalogCache() {
  cachedSnapshot = null;
  cachedVersion = null;
}

export async function getCatalogVersion() {
  const [rows] = await pool.query("SELECT version FROM catalog_meta WHERE id = 1");
  return rows[0]?.version ?? 0;
}

export async function bumpCatalogVersion(connection = pool) {
  await connection.query("UPDATE catalog_meta SET version = version + 1 WHERE id = 1");
}

export async function invalidateCatalog(connection = pool) {
  await bumpCatalogVersion(connection);
  clearCatalogCache();
}

export async function getCatalogSnapshot() {
  const version = await getCatalogVersion();
  if (cachedSnapshot && cachedVersion === version) return cachedSnapshot;
  if (inFlight && inFlight.version === version) return inFlight.promise;

  const promise = (async () => {
    const [brands, types, products] = await Promise.all([
      pool.query("SELECT id, nombre, logo_url, imagen_url FROM marcas ORDER BY nombre"),
      pool.query("SELECT id, nombre FROM tipos ORDER BY nombre"),
      pool.query(
        `SELECT p.id, p.nombre, p.precio, p.precio_oferta, p.marca_id, m.nombre AS marca_nombre,
                p.tipo_id, t.nombre AS tipo_nombre,
                (SELECT i.url FROM variantes v JOIN imagenes i ON i.variante_id = v.id
                 WHERE v.producto_id = p.id AND v.activo = 1 ORDER BY v.id, i.orden, i.id LIMIT 1) AS imagen_url,
                (SELECT CASE WHEN EXISTS (SELECT 1 FROM variantes v WHERE v.producto_id = p.id AND v.activo = 1 AND v.disponible = 1) THEN 1 ELSE 0 END) AS disponible
         FROM productos p
         JOIN marcas m ON m.id = p.marca_id
         JOIN tipos t ON t.id = p.tipo_id
         WHERE p.activo = 1
         ORDER BY p.created_at DESC, p.id DESC
         LIMIT ?`,
        [SNAPSHOT_LIMIT]
      ),
    ]);

    cachedSnapshot = { version, brands: brands[0], types: types[0], products: products[0] };
    cachedVersion = version;
    return cachedSnapshot;
  })();

  inFlight = { version, promise };
  try {
    return await promise;
  } finally {
    if (inFlight?.promise === promise) inFlight = null;
  }
}
