const axios = require("axios");

// Endpoint from the PDF (Algiers: latitude=36.75, longitude=3.06)
const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=36.75&longitude=3.06&current_weather=true&hourly=relativehumidity_2m";

async function fetchWeather() {
  const response = await axios.get(URL);
  const data = response.data;

  // Temperature comes from current_weather
  const temperature = data.current_weather.temperature;

  // Humidity comes from the hourly array: find the entry for the current hour
  const currentHour = data.current_weather.time.slice(0, 13); // e.g. "2026-12-21T17"
  const index = data.hourly.time.findIndex((t) => t.startsWith(currentHour));
  const humidity = data.hourly.relativehumidity_2m[index];

  return {
    temperature: temperature,
    humidity: humidity,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;