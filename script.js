const API_KEY = "46403d3717c34d13a76130628260507";
const API_BASE = "https://api.weatherapi.com/v1/forecast.json";

const form = document.getElementById("weather-form");
const locationInput = document.getElementById("location-input");
const emptyState = document.getElementById("empty-state");
const resultsContent = document.getElementById("results-content");
const errorMessage = document.getElementById("error-message");

const placeName = document.getElementById("place-name");
const updatedAt = document.getElementById("updated-at");
const currentTemp = document.getElementById("current-temp");
const conditionText = document.getElementById("condition-text");
const maxTemp = document.getElementById("max-temp");
const minTemp = document.getElementById("min-temp");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const weatherIcon = document.getElementById("weather-icon");

function setVisibleResult(hasResult) {
  emptyState.classList.toggle("hidden", hasResult);
  resultsContent.classList.toggle("hidden", !hasResult);
}

function setError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.toggle("hidden", !message);
}

function formatTime(value) {
  return new Date(value).toLocaleString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

async function fetchWeather(location) {
  const url = new URL(API_BASE);
  url.searchParams.set("key", API_KEY);
  url.searchParams.set("q", location);
  url.searchParams.set("days", "1");
  url.searchParams.set("aqi", "no");
  url.searchParams.set("alerts", "no");

  const response = await fetch(url);
  const payload = await response.json();

  if (!response.ok || payload.error) {
    throw new Error(payload?.error?.message || "Unable to find that location.");
  }

  return payload;
}

function renderWeather(data) {
  const currentDay = data.forecast.forecastday[0].day;
  const current = data.current;

  placeName.textContent = `${data.location.name}, ${data.location.region || data.location.country}`;
  updatedAt.textContent = `Updated ${formatTime(current.last_updated)}`;
  currentTemp.textContent = Math.round(current.temp_c);
  conditionText.textContent = current.condition.text;
  maxTemp.textContent = `${Math.round(currentDay.maxtemp_c)}°C`;
  minTemp.textContent = `${Math.round(currentDay.mintemp_c)}°C`;
  feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
  humidity.textContent = `${current.humidity}%`;

  weatherIcon.src = `https:${current.condition.icon}`;
  weatherIcon.alt = current.condition.text;

  setError("");
  setVisibleResult(true);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const location = locationInput.value.trim();
  if (!location) {
    setError("Please enter a location.");
    return;
  }

  setError("");
  setVisibleResult(false);
  emptyState.innerHTML = "<h2>Looking up weather...</h2><p>Please wait a moment.</p>";

  try {
    const data = await fetchWeather(location);
    renderWeather(data);
  } catch (error) {
    emptyState.innerHTML = "<h2>Waiting for a location</h2><p>Search for a place to see today’s temperature instantly.</p>";
    setVisibleResult(false);
    setError(error.message || "Something went wrong while loading the weather.");
  }
});

locationInput.focus();