
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Check whether backend is running
app.get("/", (req, res) => {
  res.send("Rajasthan Tour & Travels Backend is Running!");
});

// Save a booking
app.post("/api/bookings", async (req, res) => {
  try {
    const {
      name,
      email,
      destination,
      travellers,
      travel_date,
      journey_style,
      notes
    } = req.body;

    if (!name || !email || !destination || !travellers || !travel_date) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required details."
      });
    }

    const result = await pool.query(
      `INSERT INTO bookings
      (name, email, destination, travellers, travel_date, journey_style, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        name,
        email,
        destination,
        travellers,
        travel_date,
        journey_style || null,
        notes || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Booking saved successfully!",
      bookingId: result.rows[0].id
    });

  } catch (error) {
    console.error("Booking error:", error.message);

    res.status(500).json({
      success: false,
      message: "Booking could not be saved."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
