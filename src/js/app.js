

// app.js
// Entry point of the Weather Widget
// Loads the 5 required cities, initializes slides, UI, and carousel.

import { getWeatherData } from "./api.js";
import { createSlide, updateSlide } from "./ui.js";
import { initCarousel } from "./carousel.js";

// Cities required by the assignment
const CITIES = ["London", "Milan", "Bangkok", "Los Angeles", "Nairobi"];

// DOM references
const track = document.getElementById("carousel-track");
const pagination = document.getElementById("pagination");

// -------------------------------------------
// Initialization
// -------------------------------------------
async function init() {
  // 1. Create empty slides first (so layout is stable)
  CITIES.forEach((city) => {
    const slide = createSlide(city);
    track.appendChild(slide);
  });

  // 2. Load weather data for each city
  for (const city of CITIES) {
    try {
      const data = await getWeatherData(city);
      updateSlide(city, data);
    } catch (error) {
      console.error("Error loading data for:", city, error);
    }
  }

  // 3. Activate carousel once slides are ready
  initCarousel(track, pagination, CITIES.length);
}

// Start the widget
init();