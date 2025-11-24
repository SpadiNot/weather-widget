# Weather Widget

A responsive, mobile-first weather widget that shows current weather and a 7-day forecast for:

- London
- Milan
- Bangkok
- Los Angeles
- Nairobi

The widget uses the OpenWeather API and plain HTML/CSS/JavaScript (no frameworks) and includes a custom carousel, day/night backgrounds, and custom SVG weather icons.

> ⚠️ **Note about the API key**  
> I am aware that sharing an API key publicly is not safe for production usage.  
> However, for the sake of easy setup and review for this assignment, the OpenWeather API key is intentionally hard-coded in `src/js/api.js` so the project works out-of-the-box.

---

## 1. Tech Stack

- **HTML5** – semantic structure for the widget and carousel.
- **CSS3** – custom styling, responsive layout, no CSS frameworks.
- **Vanilla JavaScript (ES modules)** – logic for:
  - API calls (OpenWeather)
  - Custom carousel
  - Day/night background switching
  - UI rendering and updates
- **OpenWeather API**
  - `/data/2.5/weather` for current conditions per city
  - `/data/3.0/onecall` for the 7-day forecast (One Call 3.0)
- **Custom SVG icon set** – local SVG files mapped to OpenWeather icon codes.

---

## 2. Project Structure

```text
weather-widget/
├─ index.html             # Main entry point
├─ src/
│  ├─ css/
│  │  └─ style.css        # All styles (mobile-first + desktop)
│  └─ js/
│     ├─ app.js           # App bootstrap, orchestrates everything
│     ├─ api.js           # OpenWeather API calls
│     ├─ carousel.js      # Custom carousel logic
│     └─ ui.js            # DOM creation + updates (slides, forecast, icons)
└─ assets/
   ├─ backgrounds/        # Day/night background images per city
   └─ icons/              # SVG weather icons
```

## 3. How to Run the Project Locally

This is a static project (no backend). You only need a local web server so that ES modules and relative paths work correctly.

VS Code + Live Server 
-	Open the project folder in VS Code.
-	Install the Live Server extension (if you don’t have it already).
-	Right-click index.html → “Open with Live Server”.
-	Your browser will open at a URL like http://127.0.0.1:5500/ and the widget should load.

## 4. Weather API Usage

The project uses OpenWeather:

Current Weather (/data/2.5/weather)

Used to fetch current conditions for each fixed city:
- main.temp → current temperature
- main.temp_min, main.temp_max → current min/max window
- weather[0].description, weather[0].icon → text + icon code
- coord.lat, coord.lon → used for the forecast API

One Call 3.0 (/data/3.0/onecall)

Called once per city using its latitude/longitude to get the 7-day forecast.
From daily[], the widget uses:
- daily[i].dt → weekday name (e.g. SUN, MON)
- daily[i].temp.min, .max → daily minimum and maximum temperatures
- daily[i].weather[0].icon → forecast condition icon

The API key is stored as API_KEY in src/js/api.js.
For this project, it is deliberately committed so the reviewer does not need to create their own key.

## 5. Design & UX Choices

Mobile-First Layout
- The UI is designed mobile-first, then enhanced for desktop:
- On small screens, the card is centered with a simple vertical flow:
	- City name
	- Current temperature and icon
	- Current weather description
	- Today’s min/max
	- Vertical 7-day forecast list
- The carousel uses full-screen background images and horizontal sliding between cities.
- Pagination dots at the bottom indicate the active city.

Desktop Layout (>768px)
- On larger screens, the card becomes wider and splits into two main columns:
- Left side (current-panel):
  - City name at the top-left
	- Current temperature + icon directly underneath
  - Current weather description
	- Today’s min/max temperatures
- Right side (forecast-panel):
	- A full-height, vertically stacked 7-day forecast list
	- This gives a dashboard-like layout where the “now” section and the multi-day forecast are clearly separated and visible at a glance.

Custom Carousel
- Implemented with vanilla JS and CSS transforms:
	- No external carousel plugins.
	- Slides move using transform: translateX(...).
	- Pagination dots allow jumping directly to a city.
	- Each slide corresponds to one of the five fixed cities required in the brief.

Day/Night Backgrounds per City
- Each city has two backgrounds in assets/backgrounds:
	- city-day.jpg
	- city-night.jpg
- The code inspects the OpenWeather icon code suffix (d vs n) to determine if it’s currently day or night in that city.
- Based on that:
	-	The slide background is set to the appropriate day or night image.
	-	The card’s gradient becomes slightly darker at night to improve contrast.
	-	Forecast items also adjust their background subtly in night mode.

Custom SVG Weather Icons
-	The project uses a local SVG icon set in assets/icons/ instead of OpenWeather’s default PNGs.
-	A mapping (ICON_MAP in ui.js) converts OpenWeather icon codes (e.g. "01d", "10n") into SVG file names (e.g. clear-day.svg, rain.svg).
-	This ensures:
 -	Consistent visual style.
 -	dependency on external image URLs.
 -	Faster loading once assets are cached.

Forecast List Design
-	The forecast section is a vertical list of days:
	-	Left: weekday label (MON, TUE, etc.)
	-	Right: condition icon + min/max temperatures.
	-	Icons and temperatures are aligned so columns line up vertically:
	-	The temperature block has a fixed width and right-aligned text.
	-	Icons sit just to the left of the temperatures.
-	On mobile, the list appears below the main info.
-	On desktop, it occupies the entire right side of the card.

⸻

## 6. Technical Implementation Notes

Modules

The JavaScript is split into focused modules:
-	app.js
  -	Defines the list of cities.
  -	Initializes the slides.
  -	Coordinates initial data loading.
-	api.js
  -	Handles all interactions with OpenWeather.
  -	Builds URLs and parameters for the current weather and One Call APIs.
-	carousel.js
  -	Manages the current slide index.
  -	Updates the carousel track transform.
  -	Handles pagination dots and slide switching.
-	ui.js
  -	Creates and updates slide markup.
  -	Injects current weather data and forecast into the DOM.
  -	Applies backgrounds, icons, and day/night classes.

Accessibility & Semantics (basic)
-	The widget is wrapped in semantic HTML elements.
-	The forecast container has descriptive aria-label text indicating it is a 7-day forecast.
-	Icons use alt text derived from the API’s description where appropriate.
-	Pagination dots visually indicate the active slide.

Performance Considerations
-	The city list is a fixed array of 5 entries, so:
-	Only 5 current weather calls.
-	Only 5 One Call forecast calls.
-	Icons and backgrounds are served locally from assets/, minimizing external HTTP requests once the page loads.
