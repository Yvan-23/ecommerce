import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../format";

function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="card">
      <Link to={`/products/${product.id}`} className="card-image">
        {product.imageUrl && !imageFailed ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="placeholder">{product.name.charAt(0)}</span>
        )}
      </Link>

      <div className="card-body">
        <span className="card-category">{product.category.name}</span>
        <h3 className="card-title">{product.name}</h3>
        <p className="card-price">{formatPrice(product.price)}</p>
        <Link to={`/products/${product.id}`} className="btn btn-link">
          View details
        </Link>
      </div>
    </div>
  );
}

export default ProductCard;