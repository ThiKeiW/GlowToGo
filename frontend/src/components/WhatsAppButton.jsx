export default function WhatsAppButton() {
  const phone = import.meta.env.VITE_WHATSAPP_PHONE || "51953157451";
  const msg = encodeURIComponent(import.meta.env.VITE_WHATSAPP_DEFAULT_MESSAGE || "Hola, vi su catalogo en GlowToGo");
  const href = `https://wa.me/${phone}?text=${msg}`;
  return (
    <a className="wa-float" href={href} target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp">
      WhatsApp
    </a>
  );
}
