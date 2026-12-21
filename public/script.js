const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const timeEl = document.getElementById("time");
const messageEl = document.getElementById("message");
const last24Body = document.getElementById("last24Body");
const allBody = document.getElementById("allBody");
const fetchBtn = document.getElementById("fetchNow");

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

function fillTable(body, readings) {
  body.innerHTML = "";
  if (readings.length === 0) {
    body.innerHTML = '<tr><td colspan="3">No readings</td></tr>';
    return;
  }
  readings.forEach((r) => {
    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + formatDate(r.timestamp) + "</td>" +
      "<td>" + r.temperature + "</td>" +
      "<td>" + r.humidity + "</td>";
    body.appendChild(row);
  });
}

async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (!res.ok) {
    tempEl.textContent = "--";
    humEl.textContent = "--";
    timeEl.textContent = "No readings yet";
    return;
  }
  const r = await res.json();
  tempEl.textContent = r.temperature;
  humEl.textContent = r.humidity;
  timeEl.textContent = formatDate(r.timestamp);
}

async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const readings = await res.json();
  fillTable(last24Body, readings);
}

async function loadAll() {
  const res = await fetch("/api/readings");
  const readings = await res.json();
  fillTable(allBody, readings);
}

async function refreshUI() {
  await loadCurrent();
  await loadLast24();
  await loadAll();
}

fetchBtn.addEventListener("click", async () => {
  messageEl.textContent = "Fetching...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) {
      throw new Error("Request failed");
    }
    messageEl.textContent = "New reading stored.";
    await refreshUI();
  } catch (err) {
    messageEl.textContent = "Error: could not fetch a new reading.";
  }
});

refreshUI();