// CartContext - stores the cart so every page can use it
import { createContext, useContext, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  // add item, or +1 if it's already in the cart
  function addToCart(item) {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
    } else {
      // price comes from MySQL as text, so turn it into a number
      setCart([...cart, { ...item, price: Number(item.price), quantity: 1 }]);
    }
  }

  function removeFromCart(id) {
    setCart(cart.filter((c) => c.id !== id));
  }

  function updateQuantity(id, quantity) {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map((c) => (c.id === id ? { ...c, quantity } : c)));
  }

  function clearCart() {
    setCart([]);
  }

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
//===============Done==========================