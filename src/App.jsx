// Main app - holds all the routes
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import Reservations from "./pages/Reservations";
import MyReservations from "./pages/MyReservations";
import Chat from "./pages/Chat";
import Admin from "./pages/Admin";

// only lets logged in users in (and only admins if adminOnly is true)
function Protected({ children, adminOnly }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" />;
  }
  return children;
}

function App() {
  return (
    <div>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/chat" element={<Chat />} />
        <Route
          path="/my-orders"
          element={
            <Protected>
              <MyOrders />
            </Protected>
          }
        />
        <Route
          path="/reservations"
          element={
            <Protected>
              <Reservations />
            </Protected>
          }
        />
        <Route
          path="/my-reservations"
          element={
            <Protected>
              <MyReservations />
            </Protected>
          }
        />
        <Route
          path="/admin"
          element={
            <Protected adminOnly={true}>
              <Admin />
            </Protected>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
//===============Done==========================