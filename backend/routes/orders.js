// routes/orders.js - orders (matches orders and order_items tables)
const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");

// POST place an order (logged in customers)
router.post("/", requireLogin, async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { items, order_type, address, payment_method } = req.body;

    // validation
    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ error: "Order must have at least one item" });
    }
    if (!["pickup", "delivery"].includes(order_type)) {
      return res
        .status(400)
        .json({ error: "Order type must be pickup or delivery" });
    }
    if (order_type === "delivery" && (!address || address.trim() === "")) {
      return res.status(400).json({ error: "Delivery needs an address" });
    }
    if (!["card", "cash"].includes(payment_method)) {
      return res.status(400).json({ error: "Payment must be card or cash" });
    }

    // check each item and add up the total on the server
    let total = 0;
    const checked = [];
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return res
          .status(400)
          .json({ error: "Quantity must be a whole number, 1 or more" });
      }

      const [rows] = await conn.query("SELECT * FROM menu_items WHERE id = ?", [
        item.menu_item_id,
      ]);
      if (rows.length === 0) {
        return res
          .status(400)
          .json({
            error: "Menu item " + item.menu_item_id + " does not exist",
          });
      }
      if (!rows[0].available) {
        return res
          .status(400)
          .json({ error: rows[0].name + " is not available" });
      }

      total += Number(rows[0].price) * qty;
      checked.push({ id: rows[0].id, price: rows[0].price, qty });
    }

    // transaction: save the order and its items together or not at all
    await conn.beginTransaction();

    const [result] = await conn.query(
      "INSERT INTO orders (user_id, order_type, address, payment_method, total) VALUES (?, ?, ?, ?, ?)",
      [
        req.user.id,
        order_type,
        address || null,
        payment_method,
        total.toFixed(2),
      ],
    );

    for (const c of checked) {
      await conn.query(
        "INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)",
        [result.insertId, c.id, c.qty, c.price],
      );
    }

    await conn.commit();
    res
      .status(201)
      .json({
        id: result.insertId,
        total: total.toFixed(2),
        message: "Order placed",
      });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Could not place order" });
  } finally {
    conn.release();
  }
});

// GET orders (admin sees all, customer sees only their own)
router.get("/", requireLogin, async (req, res) => {
  try {
    let orders;
    if (req.user.role === "admin") {
      [orders] = await db.query(
        "SELECT * FROM orders ORDER BY created_at DESC",
      );
    } else {
      [orders] = await db.query(
        "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
        [req.user.id],
      );
    }

    // add the items to each order
    for (const order of orders) {
      const [items] = await db.query(
        "SELECT oi.menu_item_id, m.name, oi.quantity, oi.price FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id = ?",
        [order.id],
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not get orders" });
  }
});

// GET one order (own order, or admin)
router.get("/:id", requireLogin, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM orders WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = rows[0];
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ error: "That is not your order" });
    }

    const [items] = await db.query(
      "SELECT oi.menu_item_id, m.name, oi.quantity, oi.price FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id = ?",
      [order.id],
    );
    order.items = items;
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not get order" });
  }
});

// PUT change order status (admin only)
router.put("/:id/status", requireLogin, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Preparing", "Ready", "Delivered"].includes(status)) {
      return res
        .status(400)
        .json({ error: "Status must be Preparing, Ready, or Delivered" });
    }

    const [result] = await db.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update status" });
  }
});

module.exports = router;
//===============Done==========================