// MyOrders page - loads the logged in user's orders from the backend
import { useState, useEffect } from "react";
import { api } from "../api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      const data = await api("/orders");
      setOrders(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div>
      <h1>My Orders</h1>
      <button onClick={loadOrders}>Refresh</button>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && orders.length === 0 && (
        <p>You have no orders yet. Go to the Menu to order something!</p>
      )}

      {orders.map((order) => (
        <div key={order.id} className="order-box">
          <p>
            Order #{order.id} ({order.created_at})
          </p>
          <p>Type: {order.order_type}</p>
          {order.order_type === "delivery" && <p>Address: {order.address}</p>}

          <ul>
            {order.items.map((item) => (
              <li key={item.menu_item_id}>
                {item.name} x {item.quantity}
              </li>
            ))}
          </ul>

          <p>Total: ${Number(order.total).toFixed(2)}</p>
          <p>
            <strong>Status: {order.status}</strong>
          </p>

          {order.status === "Ready" && <p>Your order is ready! 🎉</p>}
        </div>
      ))}
    </div>
  );
}

export default MyOrders;
//===============Done==========================