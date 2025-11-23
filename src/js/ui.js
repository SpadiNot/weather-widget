// ui.js
// Responsible for creating slide markup and updating it
// with current weather + 7-day forecast.

import { getWeeklyForecast } from "./api.js";

const CITY_BACKGROUND_SLUGS = {
  London: "london",
  Milan: "milan",
  Bangkok: "bangkok",
  "Los Angeles": "los-angeles",
  Nairobi: "nairobi",
};

const ICON_MAP = {
  "01d": "clear-day",
  "01n": "clear-night",

  "02d": "partly-cloudy-day",
  "02n": "partly-cloudy-night",

  "03d": "cloudy",
  "03n": "cloudy",

  "04d": "cloudy",
  "04n": "cloudy",

  "09d": "drizzle",
  "09n": "drizzle",

  "10d": "rain",
  "10n": "rain",

  "11d": "thunderstorms",
  "11n": "thunderstorms",

  "13d": "snow",
  "13n": "snow",

  "50d": "fog",
  "50n": "fog",
};

function getIconPath(iconCode) {
  const name = ICON_MAP[iconCode] || "cloudy"; // fallback icon
  // path is relative to index.html
  return `assets/icons/${name}.svg`;
}

/**
 * Set slide background image based on whether it's currently day or night
 * in that city. Uses the OpenWeather icon code suffix (d/n) to determine
 * time of day. Expects background files named like:
 *   london-day.jpg, london-night.jpg
 *   milan-day.jpg, milan-night.jpg
 *   etc. in /assets/backgrounds
 */
function setSlideBackground(slide, city, currentData) {
  if (!slide || !currentData) return;

  const weather0 = currentData.weather && currentData.weather[0];
  const iconCode = weather0 && weather0.icon;

  // icon codes end with 'd' (day) or 'n' (night), e.g. "10d", "01n"
  const isDay = iconCode ? iconCode.endsWith("d") : true;

  // toggle a CSS class so we can style night slides differently
  if (isDay) {
    slide.classList.remove("slide--night");
  } else {
    slide.classList.add("slide--night");
  }

  const slug =
    CITY_BACKGROUND_SLUGS[city] || city.toLowerCase().replace(/\s+/g, "-");

  const timeOfDay = isDay ? "day" : "night";
  const url = `assets/backgrounds/${slug}-${timeOfDay}.jpg`;

  slide.style.backgroundImage = `url("${url}")`;
}

/**
 * Safely escape text to avoid accidental HTML injection
 */
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[ch] || ch;
  });
}

/**
 * Format a UNIX timestamp (seconds) into a short weekday label, e.g. "Mon".
 */
function formatDay(dt) {
  const date = new Date(dt * 1000);
  return date.toLocaleDateString("en", { weekday: "short" });
}

/**
 * Create an empty slide for a city.
 * This is used by app.js during initial render.
 */
export function createSlide(city) {
  const el = document.createElement("article");
  el.className = "slide";
  el.dataset.city = city; // used later to find this slide again

  el.innerHTML = `
    <div class="slide-inner">
      <div class="current-panel">
        <h2 class="city-name">${escapeHtml(city)}</h2>

        <div class="current-row">
          <div class="current-temp">
            <span class="current-temp__value">--</span>
            <span class="current-temp__unit">°</span>
          </div>
          <img class="weather-icon" alt="" aria-hidden="true" />
        </div>

        <div class="weather-desc">Loading...</div>
        <div class="today-range">--° / --°</div>
      </div>

      <div class="forecast-panel" aria-label="7 day forecast">
        <div class="weekly-forecast">
          <!-- forecast items will be injected here -->
        </div>
      </div>
    </div>
  `;

  return el;
}

/**
 * Find the slide element corresponding to a given city.
 */
function findSlideByCity(city) {
  const slides = document.querySelectorAll(".slide");
  for (const slide of slides) {
    if (slide.dataset.city === city) return slide;
  }
  return null;
}

/**
 * Update the slide with the current weather data.
 * Also triggers loading of the 7-day forecast for that city.
 */
export async function updateSlide(city, currentData) {
  const slide = findSlideByCity(city);
  if (!slide || !currentData) return;

  const tempEl = slide.querySelector(".current-temp");
  const tempValueEl = slide.querySelector(".current-temp__value");
  const descEl = slide.querySelector(".weather-desc");
  const iconEl = slide.querySelector(".weather-icon");
  const rangeEl = slide.querySelector(".today-range");

  // --- current weather ---
  try {
    const roundedTemp = Math.round(currentData.main.temp);
    if (tempValueEl) {
      tempValueEl.textContent = `${roundedTemp}`;
    }
    if (rangeEl && currentData.main) {
      const min = Math.round(currentData.main.temp_min);
      const max = Math.round(currentData.main.temp_max);
      rangeEl.textContent = `max: ${max}° / min: ${min}°`;
    }
  } catch {
    if (tempValueEl) {
      tempValueEl.textContent = "--";
    }
    if (rangeEl) {
      rangeEl.textContent = "--° / --°";
    }
  }

  try {
    const weather0 = currentData.weather && currentData.weather[0];
    if (weather0) {
      descEl.textContent = weather0.description;
      const iconCode = weather0.icon;
      iconEl.src = getIconPath(iconCode);
      iconEl.alt = weather0.description || "";
      iconEl.setAttribute("aria-hidden", "false");
    } else {
      descEl.textContent = "No description";
    }
  } catch {
    descEl.textContent = "No data";
  }

  // Update background for day/night
  setSlideBackground(slide, city, currentData);

  // --- weekly forecast ---
  const coord = currentData.coord;
  if (!coord || typeof coord.lat !== "number" || typeof coord.lon !== "number") {
    return; // cannot load forecast without coordinates
  }

  await loadWeeklyForecastIntoSlide(slide, coord.lat, coord.lon);
}

/**
 * Load the 7-day forecast for given coordinates and render it inside the slide.
 * This version shows today (index 0) plus the next 6 days (up to 7 total).
 */
async function loadWeeklyForecastIntoSlide(slide, lat, lon) {
  const container = slide.querySelector(".weekly-forecast");
  if (!container) return;

  // Show a simple loading state while fetching forecast
  container.textContent = "Loading weekly forecast...";

  try {
    const daily = await getWeeklyForecast(lat, lon);
    if (!daily || daily.length === 0) {
      container.textContent = "No forecast available";
      return;
    }

    // Clear loading text
    container.innerHTML = "";

    // Show today (index 0) plus up to the next 6 days
    const days = daily.slice(0, 7);

    days.forEach((dayData) => {
      const item = document.createElement("div");
      item.className = "forecast-day";

      const dayName = formatDay(dayData.dt);
      const min = Math.round(dayData.temp.min);
      const max = Math.round(dayData.temp.max);
      const iconCode =
        dayData.weather && dayData.weather[0] && dayData.weather[0].icon;
      const iconSrc = getIconPath(iconCode || "");

      item.innerHTML = `
        <div class="forecast-day-name">${dayName}</div>
        <img class="forecast-day-icon" alt="" src="${iconSrc}">
        <div class="forecast-day-temp">${max}° / ${min}°</div>
      `;

      container.appendChild(item);
    });
  } catch (error) {
    console.error("Error loading weekly forecast", error);
    container.textContent = "Error loading forecast";
  }
}