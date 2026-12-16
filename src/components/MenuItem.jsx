// MenuItem card - shows one menu item from the database
import { useCart } from "../context/CartContext";

function MenuItem({ item }) {
  const { addToCart } = useCart();

  return (
    <div className="menu-card">
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      <p>Ingredients: {item.ingredients}</p>

      {/* only show dietary if the item has any */}
      {item.dietary && <p>Dietary: {item.dietary}</p>}

      <p>${Number(item.price).toFixed(2)}</p>
      <button onClick={() => addToCart(item)}>Add to Cart</button>
    </div>
  );
}

export default MenuItem;
//===============Done==========================