# 101475983_comp3123_labtest2 – Weather Forecast App

A React weather app that shows the current weather and a 5-day forecast for any city, using live data from the **OpenWeatherMap API**. The background theme changes with the weather condition (clear day or night, clouds, rain, thunder, snow, mist).

- **Student ID:** 101475983
- **Course:** COMP3123 Full Stack Development I, Lab Test 2
- **Live demo:** https://101475983-comp3123-labtest2.vercel.app
- **Repository:** https://github.com/YashZinzuvadiya/101475983_comp3123_labtest2

---

## API used

[OpenWeatherMap](https://openweathermap.org/api) (free tier):

| Purpose | Endpoint |
| --- | --- |
| Current weather | `GET https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}` |
| 5-day / 3-hour forecast | `GET https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={API_KEY}` |
| "Use my location" | the same endpoints with `lat` and `lon` in place of `q` |
| Condition icons | `https://openweathermap.org/img/wn/{icon}@2x.png` ([list](https://openweathermap.org/weather-conditions)) |

A sample `/weather` response for Toronto is saved in [`docs/sample-weather-response.json`](docs/sample-weather-response.json).

## Features

- **Search by city** (for example `Toronto` or `Paris,FR`), **use my location** (browser geolocation), and **recent-search chips** saved in `localStorage`.
- **Current conditions card:** day, date, city and country, local time, coordinates, OpenWeatherMap icon, temperature, condition, description, feels-like, and high/low.
- **Details grid with every field in the response:** feels like, humidity, wind speed and direction (with a compass arrow), wind gust, pressure, sea level, ground level, cloud cover, visibility, max/min temperature, rain or snow volume, sunrise and sunset (shown in the city's own time zone).
- **5-day forecast:** click a day to see its 3-hourly breakdown, including chance of rain.
- **°C / °F toggle.** The API returns Kelvin, and the app converts it on the client.
- **Refresh button.** The browser tab title shows the live temperature.
- **Dynamic themes:** the gradient is chosen from the weather condition `id` and the day/night icon suffix.
- **Error handling:** clear messages for an unknown city (404), an invalid key (401) and rate limits (429). The last good result stays on screen.
- Responsive glassmorphism layout using the **Outfit** Google Font.

## React concepts demonstrated

| Concept | Where |
| --- | --- |
| **State (`useState`)** | `App.jsx` (unit, selected day, recent searches), `SearchBar.jsx` (input text), `useWeather.js` (data, loading, error) |
| **Effects (`useEffect`)** | `useWeather.js` subscribes to the RxJS stream on mount and unsubscribes on unmount. `App.jsx` saves settings to `localStorage` and updates the tab title. |
| **Props** | `CurrentWeather`, `WeatherDetails`, `Forecast`, `SearchBar` and `WeatherIcon` all receive data and callbacks through props |
| **RxJS observables** | `weatherService.js`: `forkJoin` runs the current-weather and forecast requests in parallel, and `catchError` turns failures into values. `useWeather.js`: a `Subject` search stream with `map`, `filter`, `startWith`, `debounceTime`, `distinctUntilChanged` and `switchMap` (cancels stale requests). |
| **Custom hook** | `useWeather(initialCity, onSuccess)` |
| **HTTP client** | `axios` (wrapped with RxJS `from`) |

## Project structure

```
src/
├── App.jsx                  # layout, theme, unit toggle, state
├── index.css                # themes + responsive styles
├── components/
│   ├── SearchBar.jsx        # search form, geolocation, recent chips
│   ├── CurrentWeather.jsx   # hero card
│   ├── WeatherDetails.jsx   # all metrics grid
│   ├── Forecast.jsx         # 5-day strip + hourly breakdown
│   └── WeatherIcon.jsx      # OpenWeatherMap icon
├── hooks/useWeather.js      # RxJS search stream -> React state
├── services/weatherService.js # axios + RxJS API calls
└── utils/format.js          # unit conversion, dates, theme mapping
```

## Setup and running locally

Requirements: Node.js 20+ and a free OpenWeatherMap API key (https://home.openweathermap.org/api_keys).

```bash
git clone <your-repo-url>
cd 101475983_comp3123_labtest2
npm install
cp .env.example .env        # then paste your key into .env
npm run dev                 # http://localhost:5173
```

`.env`:

```
VITE_OWM_API_KEY=your_openweathermap_api_key_here
```

Production build: `npm run build`, then `npm run preview`.

## Deployment (Vercel)

1. Import the GitHub repository at https://vercel.com/new. Vercel detects the **Vite** framework automatically.
2. Under **Environment Variables**, add `VITE_OWM_API_KEY` with your key.
3. Deploy. If you add or change the variable later, redeploy so it is included in the build.

## Screenshots

_Save the screenshots in `screenshots/` and they will show up here._

| Screen | Description |
| --- | --- |
| ![Home](screenshots/01-home.png) | **Home (Toronto):** loads the default city on start, with the theme matching the current condition. |
| ![Details](screenshots/02-details.png) | **Details grid:** humidity, wind, pressure, visibility, sunrise and sunset. |
| ![Forecast](screenshots/03-forecast.png) | **5-day forecast:** select a day to see its 3-hour breakdown. |
| ![Search](screenshots/04-search.png) | **Search:** another city (for example London) with a rain theme and recent-search chips. |
| ![Fahrenheit](screenshots/05-fahrenheit.png) | **°F toggle:** all temperatures and wind speeds convert. |
| ![Error](screenshots/06-error.png) | **Error state:** an unknown city shows a friendly message. |
| ![Mobile](screenshots/07-mobile.png) | **Mobile layout:** responsive single column. |
| ![Postman](screenshots/08-postman.png) | **Postman:** `GET /data/2.5/weather?q=Toronto&appid={{APIkey}}` response. |

## Notes and assumptions

- No `units` parameter is sent, so the API returns Kelvin (as in the Postman sample). The UI converts to °C or °F.
- Times (local time, sunrise, sunset, forecast hours) are shown in the **searched city's time zone**, using the `timezone` offset from the response.
- The free plan's `/forecast` endpoint gives 3-hour steps over 5 days. The app groups them into days, using the min/max temperature and the icon closest to midday.
- The API key is read from `VITE_OWM_API_KEY` and is never committed (`.env` is git-ignored). Because this is a front-end-only app, the key is still visible in the browser's network requests. That is acceptable for a free-tier key in a class project.
