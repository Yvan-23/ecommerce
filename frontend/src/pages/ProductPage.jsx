import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { API_URL } from "../api";
import { formatPrice } from "../format";
import { useCart } from "../context/CartContext";

function ProductPage() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/products/${id}`),
      fetch(`${API_URL}/variants/product/${id}`),
    ])
      .then(async ([productResponse, variantsResponse]) => {
        if (!productResponse.ok) {
          throw new Error("Product not found");
        }
        const productData = await productResponse.json();
        const variantsData = variantsResponse.ok
          ? await variantsResponse.json()
          : [];

        setProduct(productData);
        setVariants(variantsData);
        if (variantsData.length > 0) {
          setSelectedColor(variantsData[0].color);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="message">Loading product...</p>;
  }
  if (error || !product) {
    return <p className="message error">{error || "Product not found"}</p>;
  }

  // Colors without repeats: ["White", "Black"]
  const colors = [...new Set(variants.map((v) => v.color))];

  // Sizes that exist in the chosen color
  const variantsOfColor = variants.filter((v) => v.color === selectedColor);

  // The exact variant (color + size) the customer picked
  const selectedVariant = variantsOfColor.find((v) => v.size === selectedSize);

  function chooseColor(color) {
    setSelectedColor(color);
    setSelectedSize("");
    setAdded(false);
  }

  function handleAdd() {
    addItem(selectedVariant, product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  let stockText = "";
  let stockClass = "stock";
  if (selectedVariant) {
    if (selectedVariant.stock === 0) {
      stockText = "Out of stock";
      stockClass = "stock out";
    } else if (selectedVariant.stock <= 5) {
      stockText = `Only ${selectedVariant.stock} left`;
      stockClass = "stock low";
    } else {
      stockText = "In stock";
      stockClass = "stock ok";
    }
  }

  const canAdd = selectedVariant && selectedVariant.stock > 0;

  let buttonText = "Select a size";
  if (selectedVariant) {
    buttonText = added ? "Added to cart ✓" : "Add to cart";
  }

  return (
    <main className="container">
      <Link to="/" className="back-link">
        ← Back to shop
      </Link>

      <div className="detail">
        <div className="detail-image">
          {product.imageUrl && !imageFailed ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="placeholder">{product.name.charAt(0)}</span>
          )}
        </div>

        <div className="detail-info">
          <span className="card-category">{product.category.name}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.description}</p>

          {variants.length === 0 ? (
            <p className="stock out">Not available right now</p>
          ) : (
            <>
              <p className="option-label">Color</p>
              <div className="options">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={color === selectedColor ? "option active" : "option"}
                    onClick={() => chooseColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>

              <p className="option-label">Size</p>
              <div className="options">
                {variantsOfColor.map((variant) => (
                  <button
                    key={variant.id}
                    className={
                      variant.size === selectedSize ? "option active" : "option"
                    }
                    disabled={variant.stock === 0}
                    onClick={() => {
                      setSelectedSize(variant.size);
                      setAdded(false);
                    }}
                  >
                    {variant.size}
                  </button>
                ))}
              </div>

              {selectedVariant && <p className={stockClass}>{stockText}</p>}

              <button
                className="btn add-btn"
                disabled={!canAdd}
                onClick={handleAdd}
              >
                {buttonText}
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductPage;