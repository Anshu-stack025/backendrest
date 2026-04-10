const express = require("express");
const router = express.Router();
const db = require("../db/db");

// Validation function
function validateBooking(data) {
  const {
    customer_name,
    contact_number,
    email,
    table_number,
    number_of_guests,
    booking_date,
    booking_time,
    advance_payment,
    status
  } = data;

  if (!customer_name || typeof customer_name !== "string") {
    return "Customer name is required.";
  }

  const phoneRegex = /^[0-9+\-\s]{7,15}$/;
  if (!contact_number || !phoneRegex.test(contact_number)) {
    return "Valid contact number is required.";
  }

  if (email) {
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return "Invalid email format.";
    }
  }

  if (!table_number || table_number <= 0) {
    return "Table number must be a positive integer.";
  }

  if (!number_of_guests || number_of_guests <= 0) {
    return "Number of guests must be a positive integer.";
  }

  if (!booking_date) {
    return "Booking date is required.";
  }

  const today = new Date().toISOString().split("T")[0];
  if (booking_date < today) {
    return "Booking date cannot be in the past.";
  }

  if (!booking_time) {
    return "Booking time is required.";
  }

  if (advance_payment < 0) {
    return "Advance payment cannot be negative.";
  }

  const validStatuses = ["Booked", "Seated", "Completed", "Cancelled"];
  if (status && !validStatuses.includes(status)) {
    return "Invalid booking status.";
  }

  return null;
}

// CREATE
router.post("/", (req, res) => {
  const error = validateBooking(req.body);
  if (error) return res.status(400).json({ error });

  const {
    customer_name,
    contact_number,
    email,
    table_number,
    number_of_guests,
    booking_date,
    booking_time,
    special_request,
    status = "Booked",
    advance_payment = 0
  } = req.body;

  const sql = `
    INSERT INTO table_booking (
      customer_name, contact_number, email, table_number,
      number_of_guests, booking_date, booking_time,
      special_request, status, advance_payment
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    sql,
    [
      customer_name,
      contact_number,
      email,
      table_number,
      number_of_guests,
      booking_date,
      booking_time,
      special_request,
      status,
      advance_payment
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ message: "Booking created successfully", booking_id: this.lastID });
    }
  );
});

// READ ALL
router.get("/", (req, res) => {
  db.all("SELECT * FROM table_booking ORDER BY booking_date, booking_time", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// READ ONE
router.get("/:id", (req, res) => {
  db.get("SELECT * FROM table_booking WHERE booking_id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Booking not found" });
    res.json(row);
  });
});

// UPDATE
router.put("/:id", (req, res) => {
  const error = validateBooking(req.body);
  if (error) return res.status(400).json({ error });

  const {
    customer_name,
    contact_number,
    email,
    table_number,
    number_of_guests,
    booking_date,
    booking_time,
    special_request,
    status = "Booked",
    advance_payment = 0
  } = req.body;

  const sql = `
    UPDATE table_booking
    SET customer_name = ?, contact_number = ?, email = ?, table_number = ?,
        number_of_guests = ?, booking_date = ?, booking_time = ?,
        special_request = ?, status = ?, advance_payment = ?, updated_at = CURRENT_TIMESTAMP
    WHERE booking_id = ?
  `;

  db.run(
    sql,
    [
      customer_name,
      contact_number,
      email,
      table_number,
      number_of_guests,
      booking_date,
      booking_time,
      special_request,
      status,
      advance_payment,
      req.params.id
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Booking not found" });
      res.json({ message: "Booking updated successfully" });
    }
  );
});

// DELETE
router.delete("/:id", (req, res) => {
  db.run("DELETE FROM table_booking WHERE booking_id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Booking not found" });
    res.json({ message: "Booking deleted successfully" });
  });
});

module.exports = router;