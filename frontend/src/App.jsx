import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Catalog from "./pages/Catalog.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Admin from "./pages/Admin.jsx";
import WhatsAppButton from "./components/WhatsAppButton.jsx";
import Navbar from "./components/Navbar.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";
import { CatalogProvider } from "./context/CatalogContext.jsx";

export default function App() {
  return (
    <AdminAuthProvider>
      <CatalogProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogo" element={<Catalog />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <WhatsAppButton />
      </CatalogProvider>
    </AdminAuthProvider>
  );
}
