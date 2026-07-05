const API_KEY = "46403d3717c34d13a76130628260507";
const API_BASE = "https://api.weatherapi.com/v1/forecast.json";

const LOCATIONS = {
  "Argentina": ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "La Plata"],
  "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
  "Bangladesh": ["Dhaka", "Chittagong", "Khulna", "Rajshahi", "Sylhet"],
  "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza"],
  "Canada": ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa"],
  "China": ["Beijing", "Shanghai", "Guangzhou", "Shenzhen", "Chengdu"],
  "Egypt": ["Cairo", "Alexandria", "Giza", "Luxor", "Aswan"],
  "France": ["Paris", "Marseille", "Lyon", "Toulouse", "Nice"],
  "Germany": ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne"],
  "India": ["Mumbai", "Delhi", "Bengaluru", "Kolkata", "Chennai", "Hyderabad"],
  "Indonesia": ["Jakarta", "Surabaya", "Bandung", "Medan", "Semarang"],
  "Italy": ["Rome", "Milan", "Naples", "Turin", "Florence"],
  "Japan": ["Tokyo", "Osaka", "Kyoto", "Yokohama", "Nagoya"],
  "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana"],
  "Netherlands": ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven"],
  "New Zealand": ["Auckland", "Wellington", "Christchurch", "Hamilton", "Dunedin"],
  "Nigeria": ["Lagos", "Abuja", "Kano", "Ibadan", "Port Harcourt"],
  "Norway": ["Oslo", "Bergen", "Trondheim", "Stavanger", "Tromsø"],
  "Pakistan": ["Karachi", "Lahore", "Islamabad", "Faisalabad", "Rawalpindi"],
  "Philippines": ["Manila", "Quezon City", "Davao", "Cebu City", "Zamboanga"],
  "Russia": ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg", "Kazan"],
  "Saudi Arabia": ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam"],
  "South Africa": ["Johannesburg", "Cape Town", "Durban", "Pretoria", "Bloemfontein"],
  "South Korea": ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon"],
  "Spain": ["Madrid", "Barcelona", "Valencia", "Seville", "Bilbao"],
  "Sweden": ["Stockholm", "Gothenburg", "Malmö", "Uppsala", "Västerås"],
  "Switzerland": ["Zurich", "Geneva", "Basel", "Bern", "Lausanne"],
  "Thailand": ["Bangkok", "Chiang Mai", "Pattaya", "Phuket", "Nonthaburi"],
  "Turkey": ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya"],
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman"],
  "United Kingdom": ["London", "Manchester", "Birmingham", "Edinburgh", "Glasgow"],
  "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "Seattle"],
  "Vietnam": ["Hanoi", "Ho Chi Minh City", "Da Nang", "Hai Phong", "Can Tho"],
};

const AQI_LABELS = {
  1: "Good",
  2: "Moderate",
  3: "Unhealthy for sensitive groups",
  4: "Unhealthy",
  5: "Very unhealthy",
  6: "Hazardous",
};

const form = document.getElementById("weather-form");
const locationInput = document.getElementById("location-input");
const locateBtn = document.getElementById("locate-btn");
const emptyState = document.getElementById("empty-state");
const resultsContent = document.getElementById("results-content");
const errorMessage = document.getElementById("error-message");

const countrySelect = document.getElementById("country-select");
const citySelect = document.getElementById("city-select");
const unitsSelect = document.getElementById("units-select");
const rangeSelect = document.getElementById("range-select");
const aqiToggle = document.getElementById("aqi-toggle");

const placeName = document.getElementById("place-name");
const updatedAt = document.getElementById("updated-at");
const currentTemp = document.getElementById("current-temp");
const tempUnit = document.getElementById("temp-unit");
const conditionText = document.getElementById("condition-text");
const maxTemp = document.getElementById("max-temp");
const minTemp = document.getElementById("min-temp");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const uv = document.getElementById("uv");
const weatherIcon = document.getElementById("weather-icon");
const forecastList = document.getElementById("forecast-list");
const aqiCard = document.getElementById("aqi-card");
const aqiIndex = document.getElementById("aqi-index");
const aqiDetail = document.getElementById("aqi-detail");

let lastData = null;

function populateCountries() {
  const countries = Object.keys(LOCATIONS).sort();
  for (const country of countries) {
    const option = document.createElement("option");
    option.value = country;
    option.textContent = country;
    countrySelect.appendChild(option);
  }
}

function populateCities(country) {
  citySelect.innerHTML = "";

  if (!country) {
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a country";
    citySelect.appendChild(placeholder);
    citySelect.disabled = true;
    return;
  }

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a city";
  citySelect.appendChild(placeholder);

  for (const city of LOCATIONS[country]) {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    citySelect.appendChild(option);
  }

  citySelect.disabled = false;
}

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

function formatDay(value) {
  return new Date(value).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

async function fetchWeather(location, { days = 3, aqi = false } = {}) {
  const url = new URL(API_BASE);
  url.searchParams.set("key", API_KEY);
  url.searchParams.set("q", location);
  url.searchParams.set("days", String(days));
  url.searchParams.set("aqi", aqi ? "yes" : "no");
  url.searchParams.set("alerts", "no");

  const response = await fetch(url);
  const payload = await response.json();

  if (!response.ok || payload.error) {
    throw new Error(payload?.error?.message || "Unable to find that location.");
  }

  return payload;
}

function renderForecast(forecastDays, useFahrenheit) {
  const upcoming = forecastDays.slice(1);

  if (upcoming.length === 0) {
    forecastList.classList.add("hidden");
    forecastList.innerHTML = "";
    return;
  }

  forecastList.innerHTML = upcoming
    .map((entry) => {
      const day = entry.day;
      const high = useFahrenheit ? Math.round(day.maxtemp_f) : Math.round(day.maxtemp_c);
      const low = useFahrenheit ? Math.round(day.mintemp_f) : Math.round(day.mintemp_c);
      const unitLabel = useFahrenheit ? "°F" : "°C";

      return `
        <article class="forecast-card">
          <p class="forecast-card__day">${formatDay(entry.date)}</p>
          <img src="https:${day.condition.icon}" alt="${day.condition.text}" />
          <p class="forecast-card__temps"><strong>${high}${unitLabel}</strong> / ${low}${unitLabel}</p>
          <p class="forecast-card__condition">${day.condition.text}</p>
        </article>
      `;
    })
    .join("");

  forecastList.classList.remove("hidden");
}

function renderAqi(airQuality) {
  if (!airQuality) {
    aqiCard.classList.add("hidden");
    return;
  }

  const epaIndex = airQuality["us-epa-index"];
  aqiIndex.textContent = AQI_LABELS[epaIndex] || "Unknown";
  aqiDetail.textContent = `PM2.5: ${Math.round(airQuality.pm2_5)} · PM10: ${Math.round(airQuality.pm10)} · O₃: ${Math.round(airQuality.o3)}`;

  aqiCard.className = "aqi-card";
  aqiCard.classList.add(`aqi-card--level-${epaIndex}`);
}

function updateDisplay() {
  if (!lastData) return;

  const useFahrenheit = unitsSelect.value === "f";
  const currentDay = lastData.forecast.forecastday[0].day;
  const current = lastData.current;

  placeName.textContent = `${lastData.location.name}, ${lastData.location.region || lastData.location.country}`;
  updatedAt.textContent = `Updated ${formatTime(current.last_updated)}`;
  tempUnit.textContent = useFahrenheit ? "°F" : "°C";

  currentTemp.textContent = useFahrenheit ? Math.round(current.temp_f) : Math.round(current.temp_c);
  conditionText.textContent = current.condition.text;

  const unitLabel = useFahrenheit ? "°F" : "°C";
  maxTemp.textContent = `${useFahrenheit ? Math.round(currentDay.maxtemp_f) : Math.round(currentDay.maxtemp_c)}${unitLabel}`;
  minTemp.textContent = `${useFahrenheit ? Math.round(currentDay.mintemp_f) : Math.round(currentDay.mintemp_c)}${unitLabel}`;
  feelsLike.textContent = `${useFahrenheit ? Math.round(current.feelslike_f) : Math.round(current.feelslike_c)}${unitLabel}`;
  humidity.textContent = `${current.humidity}%`;
  wind.textContent = useFahrenheit ? `${Math.round(current.wind_mph)} mph` : `${Math.round(current.wind_kph)} kph`;
  uv.textContent = current.uv;

  weatherIcon.src = `https:${current.condition.icon}`;
  weatherIcon.alt = current.condition.text;

  renderForecast(lastData.forecast.forecastday, useFahrenheit);
  renderAqi(current.air_quality);
  applyWeatherEffect(current.condition.text, current.is_day, current.condition.code);

  setError("");
  setVisibleResult(true);
}

async function runSearch(location) {
  setError("");
  setVisibleResult(false);
  emptyState.innerHTML = "<h2>Looking up weather...</h2><p>Please wait a moment.</p>";

  try {
    const data = await fetchWeather(location, {
      days: Number(rangeSelect.value),
      aqi: aqiToggle.checked,
    });
    lastData = data;
    updateDisplay();
  } catch (error) {
    emptyState.innerHTML = "<h2>Waiting for a location</h2><p>Search for a place to see today’s temperature instantly.</p>";
    setVisibleResult(false);
    setError(error.message || "Something went wrong while loading the weather.");
  }
}

countrySelect.addEventListener("change", () => {
  populateCities(countrySelect.value);
});

citySelect.addEventListener("change", () => {
  if (!citySelect.value) return;
  const query = `${citySelect.value}, ${countrySelect.value}`;
  locationInput.value = query;
  runSearch(query);
});

unitsSelect.addEventListener("change", updateDisplay);

rangeSelect.addEventListener("change", () => {
  if (lastData) runSearch(locationInput.value.trim());
});

aqiToggle.addEventListener("change", () => {
  if (lastData) runSearch(locationInput.value.trim());
});

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setError("Geolocation isn't available in this browser.");
    return;
  }

  setError("");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      const query = `${latitude},${longitude}`;
      locationInput.value = "My location";
      countrySelect.value = "";
      populateCities("");
      runSearch(query);
    },
    () => {
      setError("Couldn't get your location. Please allow location access or search manually.");
    }
  );
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const location = locationInput.value.trim();
  if (!location) {
    setError("Please enter a location.");
    return;
  }

  runSearch(location);
});

// ---- Visual weather effects ----

const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
const fxRoot = document.getElementById("weather-fx");

let particles = [];
let currentEffect = "";
let animationFrame = null;

function resizeCanvas() {
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function makeParticles(kind) {
  const count = kind === "snow" ? 90 : 160;
  const items = [];

  for (let i = 0; i < count; i++) {
    items.push({
      x: Math.random() * fxCanvas.width,
      y: Math.random() * fxCanvas.height,
      len: kind === "rain" ? 10 + Math.random() * 14 : 0,
      radius: kind === "snow" ? 1.5 + Math.random() * 2.5 : 0,
      speed: kind === "rain" ? 6 + Math.random() * 6 : 0.6 + Math.random() * 1.4,
      drift: kind === "snow" ? (Math.random() - 0.5) * 0.6 : 0.4,
    });
  }

  return items;
}

function drawParticles(kind) {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

  if (kind === "rain") {
    fxCtx.strokeStyle = "rgba(180, 210, 255, 0.55)";
    fxCtx.lineWidth = 1.4;
    for (const p of particles) {
      fxCtx.beginPath();
      fxCtx.moveTo(p.x, p.y);
      fxCtx.lineTo(p.x + p.drift, p.y + p.len);
      fxCtx.stroke();

      p.y += p.speed;
      p.x += p.drift;
      if (p.y > fxCanvas.height) {
        p.y = -p.len;
        p.x = Math.random() * fxCanvas.width;
      }
    }
  } else if (kind === "snow") {
    fxCtx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (const p of particles) {
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      fxCtx.fill();

      p.y += p.speed;
      p.x += Math.sin(p.y / 40) * 0.6 + p.drift;
      if (p.y > fxCanvas.height) {
        p.y = -p.radius * 2;
        p.x = Math.random() * fxCanvas.width;
      }
    }
  }

  animationFrame = requestAnimationFrame(() => drawParticles(kind));
}

function stopParticles() {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
}

function classifyCondition(text) {
  const value = text.toLowerCase();

  if (value.includes("thunder")) return "thunder";
  if (value.includes("snow") || value.includes("sleet") || value.includes("ice") || value.includes("blizzard")) return "snow";
  if (value.includes("rain") || value.includes("drizzle") || value.includes("shower")) return "rain";
  if (value.includes("fog") || value.includes("mist") || value.includes("haze")) return "fog";
  if (value.includes("cloud") || value.includes("overcast")) return "cloudy";
  return "clear";
}

function applyWeatherEffect(conditionText, isDay) {
  const kind = classifyCondition(conditionText);
  const effect = kind === "clear" ? (isDay ? "sun" : "night") : kind;

  if (effect === currentEffect) return;
  currentEffect = effect;

  fxRoot.className = "weather-fx";
  fxRoot.classList.add(`weather-fx--${effect}`);

  stopParticles();

  if (effect === "rain" || effect === "thunder") {
    particles = makeParticles("rain");
    drawParticles("rain");
  } else if (effect === "snow") {
    particles = makeParticles("snow");
    drawParticles("snow");
  }
}

populateCountries();
locationInput.focus();
