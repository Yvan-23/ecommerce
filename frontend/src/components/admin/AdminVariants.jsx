import { useState, useEffect } from "react";
import { API_URL, authJson } from "../../api";
import { useAuth } from "../../context/AuthContext";

// One line of the list: a size and color, with an editable stock number
function VariantRow({ variant, token, onDone, onFail }) {
  const [stock, setStock] = useState(String(variant.stock));
  const changed = stock !== String(variant.stock);

  async function save() {
    const number = Number(stock);
    if (stock === "" || !Number.isInteger(number) || number < 0) {
      onFail("Stock must be a whole number, 0 or more");
      return;
    }
    try {
      await authJson("PUT", `/variants/${variant.id}/stock`, token, { stock: number });
      onDone("Stock updated");
    } catch (err) {
      onFail(err.message);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${variant.color} / size ${variant.size}?`)) return;
    try {
      await authJson("DELETE", `/variants/${variant.id}`, token);
      onDone("Size deleted");
    } catch (err) {
      onFail(err.message);
    }
  }

  return (
    <div className="admin-row variant">
      <p className="cart-name">
        {variant.color} · Size {variant.size}
      </p>

      <input
        className="stock-input"
        type="number"
        min="0"
        value={stock}
        onChange={(e) => setStock(e.target.value)}
        aria-label="Stock"
      />

      <div className="admin-actions">
        <button
          className="btn btn-small"
          onClick={save}
          disabled={!changed}
        >
          Save
        </button>
        <button className="btn btn-small btn-danger" onClick={remove}>
          Delete
        </button>
      </div>
    </div>
  );
}

function AdminVariants() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [variants, setVariants] = useState([]);

  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [stock, setStock] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch(() => setError("Could not load products"));
  }, []);

  function loadVariants(id) {
    if (!id) {
      setVariants([]);
      return Promise.resolve();
    }
    return fetch(`${API_URL}/variants/product/${id}`)
      .then((response) => response.json())
      .then((data) => setVariants(data))
      .catch(() => setError("Could not load sizes"));
  }

  function handleProductChange(e) {
    const id = e.target.value;
    setProductId(id);
    setError("");
    setMessage("");
    loadVariants(id);
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const number = Number(stock);
    if (productId === "") {
      setError("Please choose a product first");
      return;
    }
    if (size.trim() === "" || color.trim() === "") {
      setError("Please type a size and a color");
      return;
    }
    if (stock === "" || !Number.isInteger(number) || number < 0) {
      setError("Stock must be a whole number, 0 or more");
      return;
    }

    try {
      await authJson("POST", "/variants", user.token, {
        size: size.trim(),
        color: color.trim(),
        stock: number,
        product: { id: Number(productId) },
      });
      setSize("");        // keep the color, so you can add the next size quickly
      setStock("");
      setMessage("Size added");
      await loadVariants(productId);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDone(text) {
    setError("");
    setMessage(text);
    loadVariants(productId);
  }

  function handleFail(text) {
    setMessage("");
    setError(text);
  }

  return (
    <div>
      <div className="admin-card">
        <h2>Sizes, colors and stock</h2>

        <label className="field">
          <span>Product</span>
          <select value={productId} onChange={handleProductChange}>
            <option value="">Choose a product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        {productId !== "" && (
          <form onSubmit={handleAdd} noValidate>
            <div className="form-grid three">
              <label className="field">
                <span>Size (S, M, 42...)</span>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Color</span>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </label>

              <label className="field">
                <span>Stock</span>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </label>
            </div>

            <div className="form-actions">
              <button className="btn" type="submit">
                Add size
              </button>
            </div>
          </form>
        )}

        {error && <p className="form-error" style={{ marginTop: 16 }}>{error}</p>}
        {message && <p className="form-info" style={{ marginTop: 16 }}>{message}</p>}
      </div>

      {productId !== "" && (
        <div className="admin-list">
          {variants.length === 0 && (
            <p className="admin-empty">
              No sizes yet. Customers cannot buy this product until you add some.
            </p>
          )}

          {variants.map((variant) => (
            <VariantRow
              key={variant.id}
              variant={variant}
              token={user.token}
              onDone={handleDone}
              onFail={handleFail}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminVariants;