import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { authJson } from "../api";
import { formatPrice } from "../format";

const METHODS = [
  { value: "MOBILE_MONEY", label: "Mobile money" },
  { value: "CARD", label: "Card" },
];

function CheckoutPage() {
  const { user, isLoggedIn, logout } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [method, setMethod] = useState("MOBILE_MONEY");
  const [orderId, setOrderId] = useState(null);   // remembers an order whose payment failed
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Not logged in: go to login, then come back here
  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }
  // Nothing to buy
  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  async function handlePlaceOrder() {
    setError("");
    setSubmitting(true);

    try {
      let id = orderId;

      // 1. Create the order (skipped if we already made it and only payment failed)
      if (!id) {
        const order = await authJson("POST", "/orders", user.token, {
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        });
        id = order.id;
        setOrderId(id);
      }

      // 2. Pay it
      await authJson("POST", "/payments", user.token, { orderId: id, method });

      navigate("/orders", { state: { justPaid: id } });
      clearCart();
    } catch (err) {
      if (err.status === 401) {
        logout();   // the login expired, so log in again
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <h1 className="page-title">Checkout</h1>

      <div className="cart-layout">
        <div className="checkout-items">
          {items.map((item) => (
            <div className="checkout-line" key={item.variantId}>
              <div>
                <p className="cart-name">{item.name}</p>
                <p className="cart-meta">
                  {item.color} · Size {item.size} · Qty {item.quantity}
                </p>
              </div>
              <p className="cart-line-total">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Payment</h2>

          <p className="option-label">Method</p>
          <div className="options">
            {METHODS.map((m) => (
              <button
                key={m.value}
                className={m.value === method ? "option active" : "option"}
                onClick={() => setMethod(m.value)}
                disabled={submitting}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="btn" onClick={handlePlaceOrder} disabled={submitting}>
            {submitting
              ? "Processing..."
              : orderId
              ? "Try payment again"
              : "Place order and pay"}
          </button>

          <p className="demo-note">Demo shop: no real money is charged.</p>
        </aside>
      </div>
    </main>
  );
}

export default CheckoutPage;