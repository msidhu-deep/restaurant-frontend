// routes/chat.js - AI menu assistant (reads the real database)
const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const db = require("../db");

// turn a list of menu items into text
function listItems(items) {
  return items
    .map((i) => i.name + " ($" + Number(i.price).toFixed(2) + ")")
    .join(", ");
}

router.post("/", async (req, res) => {
  try {
    const message = String(req.body.message || "")
      .toLowerCase()
      .trim();
    if (message === "") {
      return res.status(400).json({ error: "Please type a message" });
    }

    // login is optional here, but needed for "last order"
    let user = null;
    const header = req.headers.authorization;
    if (header) {
      try {
        user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
      } catch (err) {
        user = null;
      }
    }

    const [menu] = await db.query(
      "SELECT * FROM menu_items WHERE available = 1",
    );

    // most ordered items (used for popular and recommend)
    const [popular] = await db.query(
      "SELECT m.name, m.category, SUM(oi.quantity) AS total FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id GROUP BY m.id ORDER BY total DESC",
    );

    let reply = "";

    // 1. ingredients or allergy question about one dish
    const dish = menu.find((i) => message.includes(i.name.toLowerCase()));
    if (
      dish &&
      (message.includes("ingredient") ||
        message.includes("allerg") ||
        message.includes("what is in") ||
        message.includes("contain"))
    ) {
      reply =
        dish.name +
        " contains: " +
        dish.ingredients +
        ". Dietary: " +
        (dish.dietary || "none listed") +
        ". Please ask our staff about allergies before ordering.";
    }
    // 2. last order
    else if (message.includes("last") || message.includes("previous")) {
      if (!user) {
        reply = "Please log in so I can look up your last order.";
      } else {
        const [orders] = await db.query(
          "SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1",
          [user.id],
        );
        if (orders.length === 0) {
          reply = "You have not placed any orders yet.";
        } else {
          const [items] = await db.query(
            "SELECT m.name, oi.quantity FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id = ?",
            [orders[0].id],
          );
          reply =
            "Your last order was: " +
            items.map((i) => i.name + " x " + i.quantity).join(", ") +
            ".";
        }
      }
    }
    // 3. budget, like "under $20"
    else if (message.match(/under \$?(\d+)/)) {
      const limit = Number(message.match(/under \$?(\d+)/)[1]);
      const cheap = menu.filter((i) => Number(i.price) <= limit);
      reply =
        cheap.length > 0
          ? "Under $" + limit + " we have: " + listItems(cheap)
          : "Nothing is under $" + limit + " right now.";
    }
    // 4. dietary questions
    else if (message.includes("vegan")) {
      const found = menu.filter((i) => (i.dietary || "").includes("vegan"));
      reply =
        found.length > 0
          ? "Vegan options: " + listItems(found)
          : "We have no vegan items right now.";
    } else if (message.includes("vegetarian") || message.includes("veggie")) {
      const found = menu.filter((i) =>
        (i.dietary || "").includes("vegetarian"),
      );
      reply =
        found.length > 0
          ? "Vegetarian options: " + listItems(found)
          : "We have no vegetarian items right now.";
    } else if (message.includes("gluten")) {
      const found = menu.filter((i) =>
        (i.dietary || "").includes("gluten-free"),
      );
      reply =
        found.length > 0
          ? "Gluten-free options: " +
            listItems(found) +
            ". Please ask staff about cross-contact."
          : "We have no gluten-free items listed.";
    }
    // 5. most popular dessert
    else if (message.includes("dessert")) {
      const top = popular.find((p) => p.category === "Desserts");
      const desserts = menu.filter((i) => i.category === "Desserts");
      if (top) {
        reply = "Our most popular dessert is " + top.name + ".";
      } else if (desserts.length > 0) {
        reply = "Our desserts: " + listItems(desserts);
      } else {
        reply = "We have no desserts right now.";
      }
    }
    // 6. specials (one item per day of the week)
    else if (message.includes("special") || message.includes("today")) {
      if (menu.length === 0) {
        reply = "No menu items are available right now.";
      } else {
        const special = menu[new Date().getDay() % menu.length];
        reply =
          "Today's special is " +
          special.name +
          " for $" +
          Number(special.price).toFixed(2) +
          ".";
      }
    }
    // 7. recommendation
    else if (
      message.includes("recommend") ||
      message.includes("suggest") ||
      message.includes("popular")
    ) {
      if (popular.length > 0) {
        reply =
          "Based on popular orders, we recommend our " + popular[0].name + ".";
      } else if (menu.length > 0) {
        reply = "We recommend our " + menu[0].name + ".";
      } else {
        reply = "No menu items are available right now.";
      }
    }
    // 8. hours
    else if (
      message.includes("hour") ||
      message.includes("open") ||
      message.includes("close")
    ) {
      reply = "We are open every day from 11:00 to 22:00.";
    }
    // 9. nothing matched
    else {
      reply =
        'Sorry, I did not get that. Try asking about specials, vegetarian meals, desserts, ingredients, or "something under $15".';
    }

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "The assistant had a problem" });
  }
});

module.exports = router;
//===============Done==========================