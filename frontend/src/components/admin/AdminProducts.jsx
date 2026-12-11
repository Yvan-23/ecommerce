import { useState, useEffect } from "react";
import { API_URL, authJson, uploadImage } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { formatPrice } from "../../format";

function AdminProducts() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadProducts() {
    return fetch(`${API_URL}/products`)
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch(() => setError("Could not load products"));
  }

  useEffect(() => {
    loadProducts();
    fetch(`${API_URL}/categories`)
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setPrice("");
    setCategoryId("");
    setImageUrl("");
  }

  // The admin picks a picture: upload it now, and keep its address
  async function handleFile(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(user.token, file);
      setImageUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (name.trim() === "") {
      setError("Please type the product name");
      return;
    }
    if (price === "" || Number.isNaN(Number(price)) || Number(price) < 0) {
      setError("Please type a valid price");
      return;
    }
    if (categoryId === "") {
      setError("Please choose a category");
      return;
    }

    const body = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      imageUrl: imageUrl.trim() || null,
      category: { id: Number(categoryId) },
    };

    setSaving(true);
    try {
      if (editingId) {
        await authJson("PUT", `/products/${editingId}`, user.token, body);
        setMessage("Product updated");
      } else {
        await authJson("POST", "/products", user.token, body);
        setMessage("Product added. Now add its sizes in the 'Sizes & stock' tab.");
      }
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(product) {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || "");
    setPrice(String(product.price));
    setCategoryId(String(product.category.id));
    setImageUrl(product.imageUrl || "");
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setError("");
    setMessage("");

    try {
      await authJson("DELETE", `/products/${product.id}`, user.token);
      if (editingId === product.id) resetForm();
      setMessage("Product deleted");
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="admin-card">
        <h2>{editingId ? "Edit product" : "Add a product"}</h2>

        {categories.length === 0 && (
          <p className="form-error">Add a category first, in the Categories tab.</p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label className="field wide">
              <span>Product name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Price</span>
              <input
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Category</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field wide">
              <span>Description</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <div className="field wide">
              <span>Picture</span>
              <div className="upload-row">
                <div className="preview">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Preview" />
                  ) : (
                    <small className="cart-meta">No image</small>
                  )}
                </div>

                <div className="upload-controls">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFile}
                    disabled={uploading}
                  />
                  {uploading && <p className="cart-meta">Uploading...</p>}
                  <input
                    type="text"
                    placeholder="...or paste an image link"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-info">{message}</p>}

          <div className="form-actions">
            <button className="btn" type="submit" disabled={saving || uploading}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add product"}
            </button>
            {editingId && (
              <button
                className="btn btn-outline"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-list">
        {products.length === 0 && <p className="admin-empty">No products yet.</p>}

        {products.map((product) => (
          <div className="admin-row" key={product.id}>
            <div className="admin-thumb">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <span>{product.name.charAt(0)}</span>
              )}
            </div>

            <div>
              <p className="cart-name">{product.name}</p>
              <p className="cart-meta">
                {product.category.name} · {formatPrice(product.price)}
              </p>
            </div>

            <div className="admin-actions">
              <button
                className="btn btn-small btn-outline"
                onClick={() => handleEdit(product)}
              >
                Edit
              </button>
              <button
                className="btn btn-small btn-danger"
                onClick={() => handleDelete(product)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminProducts;