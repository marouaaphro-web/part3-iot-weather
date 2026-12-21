const axios = require("axios");

const HEADERS = {
  "User-Agent":
    "iot-weather-student-project https://github.com/marouaaphro-web/part3-iot-weather",
};

// Main source (from the PDF): Open-Meteo, Algiers
const OPEN_METEO_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=36.75&longitude=3.06&current_weather=true&hourly=relativehumidity_2m";

// Backup source: MET Norway, same location
const MET_NO_URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=36.75&lon=3.06";

async function fromOpenMeteo() {
  const response = await axios.get(OPEN_METEO_URL, {
    headers: HEADERS,
    timeout: 10000,
  });
  const data = response.data;

  const temperature = data.current_weather.temperature;

  const currentHour = data.current_weather.time.slice(0, 13);
  const index = data.hourly.time.findIndex((t) => t.startsWith(currentHour));
  const humidity = data.hourly.relativehumidity_2m[index];

  return { temperature, humidity, timestamp: new Date() };
}

async function fromMetNorway() {
  const response = await axios.get(MET_NO_URL, {
    headers: HEADERS,
    timeout: 10000,
  });
  const details = response.data.properties.timeseries[0].data.instant.details;

  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity,
    timestamp: new Date(),
  };
}

async function fetchWeather() {
  try {
    return await fromOpenMeteo();
  } catch (err) {
    console.error("Open-Meteo failed:", err.message, "- trying MET Norway");
    try {
      return await fromMetNorway();
    } catch (err2) {
      console.error("MET Norway failed:", err2.message);
      throw err2;
    }
  }
}

module.exports = fetchWeather;
module.exports.fromMetNorway = fromMetNorway;