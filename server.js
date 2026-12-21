const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();

// Enable JSON parsing
app.use(express.json());

// Serve the frontend
app.use(express.static("public"));

// Mount reading routes
app.use("/api", readingRoutes);

// Fetch a reading and store it in MongoDB
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log("Reading stored:", data);
  } catch (err) {
    console.error("fetchAndStore failed:", err.message);
  }
}

// Periodic task (IoT simulation): every 1 hour
setInterval(fetchAndStore, 60 * 60 * 1000);

// Connect to MongoDB, then start the server
const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });