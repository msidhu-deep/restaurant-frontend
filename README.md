# Restaurant Backend (Assignment 2)

This is the backend for my Smart Restaurant Management System. It is built
with Node.js, Express, and a MySQL database.

## How to run it
1. Install Node.js and MySQL
2. In MySQL Workbench, create a database called `restaurant_db` with 5 tables:
   users, menu_items, orders, order_items, reservations
3. Open a terminal in the `backend` folder and run `npm install`
4. Make a `.env` file in the `backend` folder with:
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=restaurant_db
   PORT=5000
   JWT_SECRET=any_long_text
5. Run `npm run dev`. The server starts on http://localhost:5000

## What it does
- Users can register and log in. Passwords are hashed with bcrypt.
- Login gives a JWT token. There are two roles: customer and admin.
- Admins can add, edit, and delete menu items. Everyone can view the menu.
- Customers can place orders. The server works out the total from the
  database prices, so the price can't be faked.
- Admins can change an order's status (Preparing, Ready, Delivered).
- Customers can make reservations. The server stops double booking
  (10 tables, open 11:00 to 22:00).
- Birthday and corporate events use the reservation type and notes.
- Every route checks the input and returns clear errors.

## Main endpoints
- POST /api/users/register and /api/users/login
- GET /api/menu (anyone), POST/PUT/DELETE /api/menu (admin only)
- POST /api/orders, GET /api/orders, PUT /api/orders/:id/status (admin)
- POST /api/reservations, GET /api/reservations, PUT /api/reservations/:id/cancel

## Security
- Customers only see their own orders and reservations.
- The `.env` file is in `.gitignore`, so my password is not on GitHub.

## How I tested it
I used Postman to test every route, including wrong input like a quantity
of 0, a negative price, a past date, and a short password.
