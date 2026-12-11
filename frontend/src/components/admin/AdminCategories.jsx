import { useState, useEffect } from "react";
import { API_URL, authJson } from "../../api";
import { useAuth } from "../../context/AuthContext";

function AdminCategories() {
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadCategories() {
    return fetch(`${API_URL}/categories`)
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch(() => setError("Could not load categories"));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (name.trim() === "") {
      setError("Please type a category name");
      return;
    }

    try {
      await authJson("POST", "/categories", user.token, { name: name.trim() });
      setName("");
      setMessage("Category added");
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    setError("");
    setMessage("");

    try {
      await authJson("DELETE", `/categories/${category.id}`, user.token);
      setMessage("Category deleted");
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="admin-card">
        <h2>Add a category</h2>

        <form onSubmit={handleAdd} noValidate>
          <label className="field">
            <span>Name (for example Sneakers, T-Shirts, Jeans)</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-info">{message}</p>}

          <div className="form-actions">
            <button className="btn" type="submit">
              Add category
            </button>
          </div>
        </form>
      </div>

      <div className="admin-list">
        {categories.length === 0 && (
          <p className="admin-empty">No categories yet.</p>
        )}

        {categories.map((category) => (
          <div className="admin-row simple" key={category.id}>
            <p className="cart-name">{category.name}</p>
            <div className="admin-actions">
              <button
                className="btn btn-small btn-danger"
                onClick={() => handleDelete(category)}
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

export default AdminCategories;