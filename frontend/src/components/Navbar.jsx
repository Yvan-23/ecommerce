import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function CartIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
    </svg>
  );
}

function Navbar() {
  const { totalItems } = useCart();
  const { user, isLoggedIn,isAdmin, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="brand">My Shop</Link>

      <nav className="nav-links">
        <Link to="/cart" className="nav-link icon-btn cart-link" aria-label="Cart">
          <CartIcon />
          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </Link>

        {isLoggedIn ? (
          <>
            {isAdmin && <Link to="/admin" className="nav-link">Admin</Link>}
    <Link to="/orders" className="nav-link">My orders</Link>
    <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
    <button className="nav-link" onClick={logout}>Logout</button>
  </>
        ) : (
           <Link to="/login" className="nav-link">Login</Link>
        )}
      </nav>
    </header>
  );
}

export default Navbar;