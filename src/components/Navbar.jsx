// Navbar - links change depending on who is logged in
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/menu">Menu</Link>
      <Link to="/cart">Cart</Link>
      {user && <Link to="/my-orders">My Orders</Link>}
      {user && <Link to="/reservations">Reservations</Link>}
      {user && <Link to="/my-reservations">My Reservations</Link>}
      <Link to="/chat">Chat</Link>
      {user && user.role === "admin" && <Link to="/admin">Admin</Link>}
      {user ? (
        <Link to="/" onClick={logout}>
          Logout ({user.name})
        </Link>
      ) : (
        <Link to="/login">Login</Link>
      )}
    </nav>
  );
}

export default Navbar;
//===============Done==========================