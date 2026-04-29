// db.js — MySQL connection pool setup

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',   // Use 127.0.0.1 (more reliable than localhost)
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'sneha@2006',    // Put your MySQL password if you have one
  database: process.env.DB_NAME || 'blog_app',
  port: process.env.DB_PORT || 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Optional: test connection when app starts
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Connected Successfully');
    connection.release();
  } catch (err) {
    console.error(' MySQL Connection Failed:', err.message);
  }
})();

module.exports = pool;