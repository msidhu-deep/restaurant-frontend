# Smart Restaurant Management System

This is my final project for SODV2201. It is a full-stack restaurant website.
The frontend is built with React, the backend with Node.js and Express, and
the data is stored in a MySQL database.

Customers can browse the menu, order food, book tables, and chat with an
assistant. Admins can manage the menu, orders, and reservations.


## How to run it

**1. Database**
1. Install MySQL and open MySQL Workbench.
2. Create a database called `restaurant_db`.
3. Create 5 tables: `users`, `menu_items`, `orders`, `order_items`,
   `reservations`.
4. Add a few rows to `menu_items` so the menu is not empty.

**2. Backend**
1. Open a terminal in the `backend` folder and run `npm install`.
2. Make a file called `.env` in the `backend` folder:
