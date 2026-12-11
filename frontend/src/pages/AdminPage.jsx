import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminCategories from "../components/admin/AdminCategories";
import AdminProducts from "../components/admin/AdminProducts";
import AdminVariants from "../components/admin/AdminVariants";

const TABS = [
  { id: "categories", label: "Categories" },
  { id: "products", label: "Products" },
  { id: "variants", label: "Sizes & stock" },
];

function AdminPage() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState("products");

  // Customers and visitors are sent back to the shop
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="container">
      <h1 className="page-title">Admin</h1>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? "tab active" : "tab"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "categories" && <AdminCategories />}
      {tab === "products" && <AdminProducts />}
      {tab === "variants" && <AdminVariants />}
    </main>
  );
}

export default AdminPage;