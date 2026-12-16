// Database connection - other files import this
const mysql = require("mysql2/promise");
require("dotenv").config();

// a pool keeps a few connections open and reuses them
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
});

module.exports = pool;
//===============Done==========================