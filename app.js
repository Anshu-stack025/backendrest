const express = require("express");
const cors = require("cors");
const bookingRoutes = require("./routes/bookings");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.use("/api/bookings", bookingRoutes);

app.get("/", (req, res) => {
  res.send("RTBS Backend Running...");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});