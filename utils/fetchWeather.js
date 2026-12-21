const axios = require("axios");

// Endpoint from the PDF (Algiers: latitude=36.75, longitude=3.06)
const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=36.75&longitude=3.06&current_weather=true&hourly=relativehumidity_2m";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWeather() {
  let lastError;

  // Try up to 3 times, waiting a bit longer after each failure
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await axios.get(URL, {
        headers: { "User-Agent": "iot-weather-student-project" },
        timeout: 10000,
      });
      const data = response.data;

      // Temperature comes from current_weather
      const temperature = data.current_weather.temperature;

      // Humidity comes from the hourly array: find the entry for the current hour
      const currentHour = data.current_weather.time.slice(0, 13);
      const index = data.hourly.time.findIndex((t) => t.startsWith(currentHour));
      const humidity = data.hourly.relativehumidity_2m[index];

      return {
        temperature: temperature,
        humidity: humidity,
        timestamp: new Date(),
      };
    } catch (err) {
      lastError = err;
      await sleep(attempt * 2000);
    }
  }

  throw lastError;
}

module.exports = fetchWeather;