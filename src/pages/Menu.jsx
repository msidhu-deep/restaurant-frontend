// Menu page - loads the menu from the backend, then filters it
import { useState, useEffect } from "react";
import { api } from "../api";
import MenuItem from "../components/MenuItem";

function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // one state for each filter
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");

  // load the menu once when the page opens
  useEffect(() => {
    api("/menu")
      .then((data) => setMenuItems(data))
      .catch(() => setError("Could not load the menu. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  // keep only available items that match every filter
  const filteredItems = menuItems.filter((item) => {
    const matchesAvailable = item.available;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    const matchesDietary =
      dietary === "All" || (item.dietary || "").includes(dietary);
    const matchesPrice =
      maxPrice === "" || Number(item.price) <= Number(maxPrice);

    return (
      matchesAvailable &&
      matchesSearch &&
      matchesCategory &&
      matchesDietary &&
      matchesPrice
    );
  });

  return (
    <div>
      <h1>Our Menu</h1>

      <p className="disclaimer">
        Allergies? Please ask our staff before ordering. Dietary tags are a
        guide only, and our kitchen handles nuts, gluten, and dairy.
      </p>

      <input
        type="text"
        placeholder="Search by name"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="All">All Categories</option>
        <option value="Starters">Starters</option>
        <option value="Mains">Mains</option>
        <option value="Desserts">Desserts</option>
        <option value="Beverages">Beverages</option>
      </select>

      <select value={dietary} onChange={(e) => setDietary(e.target.value)}>
        <option value="All">All Diets</option>
        <option value="vegetarian">Vegetarian</option>
        <option value="vegan">Vegan</option>
        <option value="gluten-free">Gluten-free</option>
      </select>

      <input
        type="number"
        placeholder="Max price"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
      />

      {loading && <p>Loading menu...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && filteredItems.length === 0 && (
        <p>No items match your search.</p>
      )}

      <div className="menu-grid">
        {filteredItems.map((item) => (
          <MenuItem key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

export default Menu;
//===============Done==========================