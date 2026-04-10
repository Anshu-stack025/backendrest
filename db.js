const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./bookings.db", (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS table_booking (
      booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      contact_number TEXT NOT NULL,
      email TEXT,
      table_number INTEGER NOT NULL CHECK(table_number > 0),
      number_of_guests INTEGER NOT NULL CHECK(number_of_guests > 0),
      booking_date TEXT NOT NULL,
      booking_time TEXT NOT NULL,
      special_request TEXT,
      status TEXT DEFAULT 'Booked',
      advance_payment REAL DEFAULT 0 CHECK(advance_payment >= 0),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;