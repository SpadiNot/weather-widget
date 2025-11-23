/****
 * api.js
 * Handles all API requests to OpenWeatherMap.
 * Fetches current weather + weekly forecast using One Call API.
 */

const API_KEY = "d83171f6389f3ae6f940921cf0de5215";
const WEATHER_BASE = "https://api.openweathermap.org/data/2.5";
const ONECALL_BASE = "https://api.openweathermap.org/data/3.0";

/**
 * Fetches current weather for a city.
 * Returns:
 * - temperature
 * - conditions
 * - icon
 * - coordinates (lat, lon) for weekly forecast
 */
export async function getWeatherData(city) {
  const url = `${WEATHER_BASE}/weather?q=${encodeURIComponent(
    city
  )}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to load current weather for " + city);
  }

  const data = await response.json();
  return data;
}

/**
 * Fetches 7‑day forecast using One Call API 3.0.
 * NOTE: New OWM documentation uses /onecall? but requires "exclude" options.
 */
export async function getWeeklyForecast(lat, lon) {
  const url = `${ONECALL_BASE}/onecall?lat=${lat}&lon=${lon}&exclude=hourly,minutely,alerts,current&units=metric&appid=${API_KEY}`;

  const response = await fetch(url);

  if (response.status === 401) {
    throw new Error("Invalid API key or API key not authorized for One Call 3.0");
  }

  if (response.status === 429) {
    throw new Error("Rate limit exceeded. Slow down API requests.");
  }

  if (!response.ok) {
    throw new Error("Failed to load weekly forecast");
  }

  const data = await response.json();

  // Some accounts return fewer than 7 days; safely slice
  return (data.daily || []).slice(0, 7);
}
