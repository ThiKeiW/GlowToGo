import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api/client.js";

const placeholder = import.meta.env.VITE_PLACEHOLDER_IMAGE || "/images/product-placeholder.svg";

export default function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const backTo = location.state?.from || "/catalogo";
  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((p) => {
        const variants = p.variantes || [];
        const firstAvailable = variants.find((v) => Number(v.disponible) === 1);
        setProduct(p);
        setSelected((firstAvailable || variants[0])?.id || null);
        setSelectedImage(0);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <main className="page"><p className="error">{error}</p><Link to={backTo} state={{ scrollY: location.state?.scrollY }}>Volver</Link></main>;
  if (!product) return <main className="page"><p>Cargando...</p></main>;

  const variant = product.variantes?.find((v) => v.id === selected) || product.variantes?.[0];
  const images = variant?.imagenes?.length ? variant.imagenes : [];
  const activeImage = Math.min(selectedImage, Math.max(images.length - 1, 0));
  const main = images[activeImage]?.url || placeholder;

  return (
    <main className="page">
      <p className="eyebrow"><Link to={backTo} state={{ scrollY: location.state?.scrollY }}>Volver al catalogo</Link></p>
      <div className="detail">
        <div className="gallery">
          <img className="main-img" src={main} alt={product.nombre} onError={(e) => { e.currentTarget.src = placeholder; }} />
          <div className="thumbs">
            {images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                className={`thumb ${index === activeImage ? "active" : ""}`}
                onClick={() => setSelectedImage(index)}
                aria-label={`Ver imagen ${index + 1}`}
              >
                <img src={img.url} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = placeholder; }} />
              </button>
            ))}
          </div>
        </div>
        <div className="detail-info">
          <p className="muted">{product.marca_nombre} · {product.tipo_nombre}</p>
          <h1>{product.nombre}</h1>
          {Number(product.precio_oferta) > 0 ? (
            <>
              <p className="price original">S/ {Number(product.precio).toFixed(2)}</p>
              <p className="price offer">S/ {Number(product.precio_oferta).toFixed(2)}</p>
            </>
          ) : (
            <p className="price big">S/ {Number(product.precio).toFixed(2)}</p>
          )}
          <p>{product.descripcion}</p>
          {(product.variantes?.length || 0) > 1 && (
            <div className="variants">
              <p className="label">Color / variante</p>
              <div className="variant-list">
                {product.variantes.map((v) => (
                  <button
                    key={v.id}
                    className={`chip ${v.id === selected ? "active" : ""} ${Number(v.disponible) === 1 ? "" : "unavailable"}`}
                    onClick={() => { setSelected(v.id); setSelectedImage(0); }}
                  >
                    {v.color}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="availability">{variant?.disponible ? "Disponible" : "No disponible"}</p>
        </div>
      </div>
    </main>
  );
}
