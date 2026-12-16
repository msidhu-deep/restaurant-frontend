// Cart page - cart, checkout with fake payment, sends the order to the backend
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState("pickup");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  async function handlePlaceOrder() {
    // must be logged in to order
    if (!user) {
      navigate("/login");
      return;
    }

    if (orderType === "delivery" && address.trim() === "") {
      setError("Please enter a delivery address.");
      return;
    }

    // fake card check (details are never sent or saved)
    if (paymentMethod === "card") {
      if (cardName.trim() === "") {
        setError("Please enter the name on the card.");
        return;
      }
      const digits = cardNumber.replace(/\s/g, "");
      if (!/^\d{16}$/.test(digits)) {
        setError("Card number must be 16 digits.");
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        setError("Expiry must look like MM/YY, for example 08/28.");
        return;
      }
      if (!/^\d{3}$/.test(cvv)) {
        setError("CVV must be 3 digits.");
        return;
      }
    }

    setError("");

    try {
      // send the order to the backend
      const data = await api("/orders", "POST", {
        items: cart.map((c) => ({ menu_item_id: c.id, quantity: c.quantity })),
        order_type: orderType,
        address: address,
        payment_method: paymentMethod,
      });

      setPlacedOrder({
        id: data.id,
        total: data.total,
        type: orderType,
        address: address,
        payment: paymentMethod,
        status: "Preparing",
      });
      clearCart();
    } catch (err) {
      setError(err.message);
    }
  }

  if (placedOrder) {
    return (
      <div>
        <h1>Order Confirmed!</h1>
        <p>Order #{placedOrder.id}</p>
        <p>Type: {placedOrder.type}</p>
        {placedOrder.type === "delivery" && (
          <p>Address: {placedOrder.address}</p>
        )}
        <p>Payment: {placedOrder.payment}</p>
        <p>Status: {placedOrder.status}</p>
        <p>Total: ${Number(placedOrder.total).toFixed(2)}</p>
        <button onClick={() => navigate("/my-orders")}>Track My Orders</button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div>
        <h1>Your Cart</h1>
        <p>Your cart is empty. Go to the Menu to add something!</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Your Cart</h1>

      {cart.map((item) => (
        <div key={item.id} className="cart-row">
          <h3>{item.name}</h3>
          <p>${item.price.toFixed(2)} each</p>

          <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
            -
          </button>
          <span> {item.quantity} </span>
          <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
            +
          </button>

          <p>Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>
          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}

      <h2>Total: ${total.toFixed(2)}</h2>

      <h3>How do you want your order?</h3>
      <label>
        <input
          type="radio"
          value="pickup"
          checked={orderType === "pickup"}
          onChange={(e) => setOrderType(e.target.value)}
        />
        Pickup
      </label>
      <label>
        <input
          type="radio"
          value="delivery"
          checked={orderType === "delivery"}
          onChange={(e) => setOrderType(e.target.value)}
        />
        Delivery
      </label>

      {orderType === "delivery" && (
        <div>
          <input
            type="text"
            placeholder="Delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
      )}

      <h3>Payment method</h3>
      <label>
        <input
          type="radio"
          value="card"
          checked={paymentMethod === "card"}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        Credit/Debit Card
      </label>
      <label>
        <input
          type="radio"
          value="cash"
          checked={paymentMethod === "cash"}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        Pay at {orderType === "delivery" ? "delivery" : "pickup"}
      </label>

      {paymentMethod === "card" && (
        <div>
          <p>This is a demo. Do not enter a real card number.</p>
          <input
            type="text"
            placeholder="Name on card"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Card number (16 digits)"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
          />
          <input
            type="text"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          />
          <input
            type="password"
            placeholder="CVV"
            value={cvv}
            onChange={(e) => setCvv(e.target.value)}
          />
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <button onClick={handlePlaceOrder}>Place Order</button>
    </div>
  );
}

export default Cart;
//===============Done==========================