// routes/menu.js - menu API (matches the menu_items table)
const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");

// GET all menu items (optional filter: /api/menu?category=Mains)
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;

    let rows;
    if (category) {
      [rows] = await db.query("SELECT * FROM menu_items WHERE category = ?", [
        category,
      ]);
    } else {
      [rows] = await db.query("SELECT * FROM menu_items");
    }

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not get menu items" });
  }
});

// GET one menu item by id
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM menu_items WHERE id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not get menu item" });
  }
});

// POST add a new menu item (admin only)
router.post("/", requireLogin, requireAdmin, async (req, res) => {
  try {
    const { name, category, description, ingredients, price, dietary } =
      req.body;

    // validation
    if (!name || !category || !description) {
      return res
        .status(400)
        .json({ error: "Name, category, and description are required" });
    }
    if (price === undefined || Number(price) <= 0) {
      return res.status(400).json({ error: "Price must be more than 0" });
    }

    const [result] = await db.query(
      "INSERT INTO menu_items (name, category, description, ingredients, price, dietary) VALUES (?, ?, ?, ?, ?, ?)",
      [name, category, description, ingredients || "", price, dietary || ""],
    );

    res.status(201).json({ id: result.insertId, message: "Menu item added" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not add menu item" });
  }
});

// PUT update a menu item (admin only)
router.put("/:id", requireLogin, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      ingredients,
      price,
      dietary,
      available,
    } = req.body;

    if (!name || !category || !description) {
      return res
        .status(400)
        .json({ error: "Name, category, and description are required" });
    }
    if (price === undefined || Number(price) <= 0) {
      return res.status(400).json({ error: "Price must be more than 0" });
    }

    const [result] = await db.query(
      "UPDATE menu_items SET name = ?, category = ?, description = ?, ingredients = ?, price = ?, dietary = ?, available = ? WHERE id = ?",
      [
        name,
        category,
        description,
        ingredients || "",
        price,
        dietary || "",
        available === false ? 0 : 1,
        req.params.id,
      ],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    res.json({ message: "Menu item updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update menu item" });
  }
});

// DELETE a menu item (admin only)
router.delete("/:id", requireLogin, requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM menu_items WHERE id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    res.json({ message: "Menu item deleted" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Could not delete menu item (it may be in an order)" });
  }
});

module.exports = router;
//===============Done==========================