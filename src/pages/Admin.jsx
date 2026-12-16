// Admin page - manage menu, orders, and reservations through the backend
import { useState, useEffect } from "react";
import { api } from "../api";

function Admin() {
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [message, setMessage] = useState("");

  // menu form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Starters");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [price, setPrice] = useState("");
  const [dietary, setDietary] = useState("");
  const [available, setAvailable] = useState(true);
  const [editingId, setEditingId] = useState(null); // null = adding
  const [formError, setFormError] = useState("");

  // load everything from the backend
  async function loadAll() {
    try {
      const [m, o, r] = await Promise.all([
        api("/menu"),
        api("/orders"),
        api("/reservations"),
      ]);
      setMenu(m);
      setOrders(o);
      setReservations(r);
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function resetForm() {
    setName("");
    setCategory("Starters");
    setDescription("");
    setIngredients("");
    setPrice("");
    setDietary("");
    setAvailable(true);
    setEditingId(null);
    setFormError("");
  }

  async function handleMenuSubmit(e) {
    e.preventDefault();

    if (name.trim() === "" || description.trim() === "") {
      setFormError("Please fill in the name and description.");
      return;
    }
    if (price === "" || Number(price) <= 0) {
      setFormError("Price must be more than 0.");
      return;
    }

    const item = {
      name,
      category,
      description,
      ingredients,
      price: Number(price),
      dietary,
      available,
    };

    try {
      if (editingId === null) {
        await api("/menu", "POST", item);
      } else {
        await api("/menu/" + editingId, "PUT", item);
      }
      resetForm();
      loadAll();
    } catch (err) {
      setFormError(err.message);
    }
  }

  // fill the form so an item can be edited
  function handleEdit(item) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setDescription(item.description);
    setIngredients(item.ingredients || "");
    setPrice(item.price);
    setDietary(item.dietary || "");
    setAvailable(Boolean(item.available));
    setFormError("");
  }

  async function handleDelete(id) {
    try {
      await api("/menu/" + id, "DELETE");
      loadAll();
    } catch (err) {
      setMessage(err.message);
    }
  }

  // show or hide an item on the customer menu
  async function toggleAvailable(item) {
    try {
      await api("/menu/" + item.id, "PUT", {
        name: item.name,
        category: item.category,
        description: item.description,
        ingredients: item.ingredients,
        price: item.price,
        dietary: item.dietary,
        available: !item.available,
      });
      loadAll();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function changeOrderStatus(id, status) {
    try {
      await api("/orders/" + id + "/status", "PUT", { status });
      loadAll();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function changeReservationStatus(id, status) {
    try {
      await api("/reservations/" + id + "/status", "PUT", { status });
      loadAll();
    } catch (err) {
      setMessage(err.message);
    }
  }

  // simple analytics
  const revenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const counts = {};
  orders.forEach((o) => {
    o.items.forEach((i) => {
      counts[i.name] = (counts[i.name] || 0) + i.quantity;
    });
  });
  const popular =
    Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || "None yet";

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {message && <p className="error">{message}</p>}

      <h2>Analytics</h2>
      <div className="stats">
        <div className="stat">
          <strong>{orders.length}</strong>
          <br />
          Total orders
        </div>
        <div className="stat">
          <strong>${revenue.toFixed(2)}</strong>
          <br />
          Revenue
        </div>
        <div className="stat">
          <strong>{popular}</strong>
          <br />
          Most popular item
        </div>
        <div className="stat">
          <strong>{reservations.length}</strong>
          <br />
          Reservations
        </div>
      </div>

      <h2>Manage Menu</h2>
      <h3>{editingId === null ? "Add New Item" : "Edit Item"}</h3>
      <form onSubmit={handleMenuSubmit}>
        <div>
          <label>Name: </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label>Category: </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Starters">Starters</option>
            <option value="Mains">Mains</option>
            <option value="Desserts">Desserts</option>
            <option value="Beverages">Beverages</option>
          </select>
        </div>
        <div>
          <label>Description: </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label>Ingredients (commas): </label>
          <input
            type="text"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
          />
        </div>
        <div>
          <label>Price: </label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label>Dietary (vegetarian, vegan, gluten-free): </label>
          <input
            type="text"
            value={dietary}
            onChange={(e) => setDietary(e.target.value)}
          />
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
            />
            Available
          </label>
        </div>

        {formError && <p className="error">{formError}</p>}

        <button type="submit">
          {editingId === null ? "Add Item" : "Save Changes"}
        </button>
        {editingId !== null && (
          <button type="button" onClick={resetForm}>
            Cancel Edit
          </button>
        )}
      </form>

      <h3>Current Menu Items</h3>
      {menu.map((item) => (
        <div key={item.id} className="menu-row">
          <p>
            {item.name} ({item.category}) - ${Number(item.price).toFixed(2)}
            {!item.available && " - HIDDEN"}
          </p>
          <button onClick={() => handleEdit(item)}>Edit</button>
          <button onClick={() => toggleAvailable(item)}>
            {item.available ? "Hide" : "Show"}
          </button>
          <button onClick={() => handleDelete(item.id)}>Delete</button>
        </div>
      ))}

      <h2>Orders</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((order) => (
        <div key={order.id} className="order-box">
          <p>
            Order #{order.id} (customer id {order.user_id})
          </p>
          <p>
            Type: {order.order_type} | Payment: {order.payment_method}
          </p>
          {order.order_type === "delivery" && <p>Address: {order.address}</p>}
          <ul>
            {order.items.map((item) => (
              <li key={item.menu_item_id}>
                {item.name} x {item.quantity}
              </li>
            ))}
          </ul>
          <p>Total: ${Number(order.total).toFixed(2)}</p>

          <label>Status: </label>
          <select
            value={order.status}
            onChange={(e) => changeOrderStatus(order.id, e.target.value)}
          >
            <option value="Preparing">Preparing</option>
            <option value="Ready">Ready</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      ))}

      <h2>Reservations</h2>
      {reservations.length === 0 && <p>No reservations yet.</p>}
      {reservations.map((res) => (
        <div key={res.id} className="reservation-box">
          <p>Name: {res.name}</p>
          <p>
            Date: {res.reservation_date} at {res.reservation_time.slice(0, 5)}
          </p>
          <p>
            Guests: {res.guests} (table {res.table_number})
          </p>
          <p>Type: {res.type}</p>
          {res.notes && <p>Notes: {res.notes}</p>}
          <p>Status: {res.status}</p>

          <button onClick={() => changeReservationStatus(res.id, "Approved")}>
            Approve
          </button>
          <button onClick={() => changeReservationStatus(res.id, "Cancelled")}>
            Cancel
          </button>
        </div>
      ))}
    </div>
  );
}

export default Admin;
//===============Done==========================