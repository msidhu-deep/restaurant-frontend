// routes/reservations.js - tables and events, with double booking check
const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireLogin, requireAdmin } = require("../middleware/auth");

// the restaurant has 10 tables, open 11:00 to 22:00
const TOTAL_TABLES = 10;
const OPEN_TIME = "11:00";
const CLOSE_TIME = "22:00";

// POST make a reservation (logged in customers)
router.post("/", requireLogin, async (req, res) => {
  try {
    const { name, reservation_date, reservation_time, guests, type, notes } =
      req.body;

    // validation
    if (!name || !reservation_date || !reservation_time) {
      return res
        .status(400)
        .json({ error: "Name, date, and time are required" });
    }

    const today = new Date().toISOString().split("T")[0];
    if (reservation_date < today) {
      return res.status(400).json({ error: "Date cannot be in the past" });
    }

    // restaurant must be open
    if (reservation_time < OPEN_TIME || reservation_time > CLOSE_TIME) {
      return res.status(400).json({ error: "We are open from 11:00 to 22:00" });
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
      return res.status(400).json({ error: "Guests must be between 1 and 20" });
    }

    const resType = type || "regular";
    if (!["regular", "birthday", "corporate"].includes(resType)) {
      return res
        .status(400)
        .json({ error: "Type must be regular, birthday, or corporate" });
    }

    // double booking check: which tables are taken at this date and time?
    const [taken] = await db.query(
      "SELECT table_number FROM reservations WHERE reservation_date = ? AND reservation_time = ? AND status != 'Cancelled'",
      [reservation_date, reservation_time],
    );
    const takenNumbers = taken.map((t) => t.table_number);

    // pick the first free table
    let freeTable = null;
    for (let i = 1; i <= TOTAL_TABLES; i++) {
      if (!takenNumbers.includes(i)) {
        freeTable = i;
        break;
      }
    }

    if (freeTable === null) {
      return res
        .status(409)
        .json({
          error: "No tables free at that time. Please pick another time.",
        });
    }

    const [result] = await db.query(
      "INSERT INTO reservations (user_id, name, reservation_date, reservation_time, guests, table_number, type, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        req.user.id,
        name,
        reservation_date,
        reservation_time,
        guestCount,
        freeTable,
        resType,
        notes || "",
      ],
    );

    res
      .status(201)
      .json({
        id: result.insertId,
        table_number: freeTable,
        message: "Reservation created",
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not make reservation" });
  }
});

// GET reservations (admin sees all, customer sees their own)
router.get("/", requireLogin, async (req, res) => {
  try {
    let rows;
    if (req.user.role === "admin") {
      [rows] = await db.query(
        "SELECT * FROM reservations ORDER BY reservation_date, reservation_time",
      );
    } else {
      [rows] = await db.query(
        "SELECT * FROM reservations WHERE user_id = ? ORDER BY reservation_date, reservation_time",
        [req.user.id],
      );
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not get reservations" });
  }
});

// PUT update my reservation (guests and notes only)
router.put("/:id", requireLogin, async (req, res) => {
  try {
    const { guests, notes } = req.body;

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
      return res.status(400).json({ error: "Guests must be between 1 and 20" });
    }

    const [rows] = await db.query("SELECT * FROM reservations WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: "That is not your reservation" });
    }

    await db.query(
      "UPDATE reservations SET guests = ?, notes = ? WHERE id = ?",
      [guestCount, notes || "", req.params.id],
    );
    res.json({ message: "Reservation updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update reservation" });
  }
});

// PUT cancel my reservation
router.put("/:id/cancel", requireLogin, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM reservations WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: "That is not your reservation" });
    }

    await db.query(
      "UPDATE reservations SET status = 'Cancelled' WHERE id = ?",
      [req.params.id],
    );
    res.json({ message: "Reservation cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not cancel reservation" });
  }
});

// PUT approve or cancel (admin only)
router.put("/:id/status", requireLogin, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Approved", "Cancelled"].includes(status)) {
      return res
        .status(400)
        .json({ error: "Status must be Pending, Approved, or Cancelled" });
    }

    const [result] = await db.query(
      "UPDATE reservations SET status = ? WHERE id = ?",
      [status, req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    res.json({ message: "Reservation status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update status" });
  }
});

module.exports = router;
//===============Done==========================