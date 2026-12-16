// Backend server - starts Express and connects all routes
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const menuRoutes = require("./routes/menu");
const userRoutes = require("./routes/users");
const orderRoutes = require("./routes/orders");
const reservationRoutes = require("./routes/reservations");
const chatRoutes = require("./routes/chat");

const app = express();

// middleware must come BEFORE the routes
app.use(cors());
app.use(express.json());

// test routes
app.get("/", (req, res) => {
  res.json({ message: "Restaurant API is running" });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM menu_items");
    res.json({ message: "Database connected", menuItems: rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database connection failed" });
  }
});

// connect the route files
app.use("/api/menu", menuRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/chat", chatRoutes);

// unknown URL
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// last resort error handler (bad JSON, etc.)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
//===============Done==========================