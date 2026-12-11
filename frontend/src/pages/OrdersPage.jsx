import { useState, useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authJson } from "../api";
import { formatPrice } from "../format";

function OrdersPage() {
  const { user, isLoggedIn, logout } = useAuth();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoggedIn) return;

    authJson("GET", "/orders/my", user.token)
      .then((data) => setOrders(data))
      .catch((err) => {
        if (err.status === 401) {
          logout();
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [isLoggedIn, user?.token]);

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: "/orders" }} replace />;
  }

  const justPaid = location.state?.justPaid;

  return (
    <main className="container">
      <h1 className="page-title">My orders</h1>

      {justPaid && (
        <p className="form-info">
          Thank you! Order #{justPaid} was placed and paid.
        </p>
      )}

      {loading && <p className="message">Loading your orders...</p>}
      {error && <p className="message error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-cart">
          <h1>No orders yet</h1>
          <p>When you buy something, it will show up here.</p>
          <Link to="/" className="btn btn-link empty-btn">
            Start shopping
          </Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-head">
              <div>
                <p className="order-title">Order #{order.id}</p>
                <p className="cart-meta">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <span className={`status-badge status-${order.status}`}>
                {order.status}
              </span>
            </div>

            {order.items.map((item) => (
              <div className="order-line" key={item.id}>
                <span>
                  {item.variant.product.name} · {item.variant.color} · Size{" "}
                  {item.variant.size} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}

            <div className="order-total">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default OrdersPage;