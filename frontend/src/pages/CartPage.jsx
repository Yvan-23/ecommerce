import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../format";

function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalItems, totalPrice } =
    useCart();

  if (items.length === 0) {
    return (
      <main className="container">
        <div className="empty-cart">
          <h1>Your cart is empty</h1>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/" className="btn btn-link empty-btn">
            Start shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <h1 className="page-title">Your cart</h1>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map((item) => (
            <div className="cart-item" key={item.variantId}>
              <div className="cart-thumb">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="placeholder">{item.name.charAt(0)}</span>
                )}
              </div>

              <div className="cart-info">
                <Link to={`/products/${item.productId}`} className="cart-name">
                  {item.name}
                </Link>
                <p className="cart-meta">
                  {item.color} · Size {item.size}
                </p>
                <p className="cart-price">{formatPrice(item.price)}</p>
              </div>

              <div className="qty">
                <button
                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <p className="cart-line-total">
                {formatPrice(item.price * item.quantity)}
              </p>

              <button
                className="remove-btn"
                onClick={() => removeItem(item.variantId)}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order summary</h2>

          <div className="summary-row">
            <span>Items</span>
            <span>{totalItems}</span>
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>

         <Link to="/checkout" className="btn btn-link">
  Checkout
</Link>
          <button className="clear-btn" onClick={clearCart}>
            Clear cart
          </button>
        </aside>
      </div>
    </main>
  );
}

export default CartPage;