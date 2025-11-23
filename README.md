# Weather Widget

Responsive, mobile-first weather widget for 5 cities (London, Milan, Bangkok, Los Angeles, Nairobi).

## How to run

1. Clone the repo.
2. Create a free OpenWeather API key.
3. Put your key in `src/js/api.js` (`API_KEY` constant).
4. Open `index.html` with a local server (e.g. VS Code Live Server).

## Tech

- HTML + CSS (no frameworks)
- Vanilla JavaScript modules
- OpenWeather One Call 3.0 + Current Weather
- Custom carousel + day/night background switching

## Design notes

- Mobile-first layout, desktop layout > 768px with split card (today / forecast).
- Custom SVG icon set for weather conditions.
- Focus on smooth transitions and readability (glassmorphism card, darker night mode).
