# 101475983_comp3123_labtest2

COMP3123 Lab Test 2 – Weather app built with React.

Live site: https://101475983-comp3123-labtest2.vercel.app
Repo: https://github.com/YashZinzuvadiya/101475983_comp3123_labtest2

Student ID: 101475983

## About

A weather app where you can search any city and see its current weather and a 5 day forecast. It loads Toronto by default. The background colour changes based on the weather (clear, cloudy, rain, snow, etc.) and whether it's day or night in that city.

What it shows:

- City, country, date and local time
- Weather icon, temperature, condition and "feels like"
- Humidity, wind speed/direction/gust, pressure, sea and ground level, cloud cover, visibility, min/max temp, sunrise and sunset
- 5 day forecast. Clicking a day shows the 3-hour breakdown for it.

Other stuff I added:

- Search by city name (you can add a country code like `Paris,FR`)
- A location button that uses the browser's geolocation
- Recent searches (last 5, saved in localStorage)
- °C / °F toggle
- Refresh button
- Error message if the city isn't found or the key is wrong
- Works on mobile

## API

I used the OpenWeatherMap API (free plan):

- Current weather: `https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API key}`
- Forecast: `https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={API key}`
- Icons: `https://openweathermap.org/img/wn/{icon}@2x.png`

I didn't pass a `units` param so temperatures come back in Kelvin, and the app converts them. There's a sample response in `docs/sample-weather-response.json`.

## How it's built

- React + Vite
- axios for the requests
- RxJS for the search. Searches go into a Subject, and the stream uses `debounceTime`, `distinctUntilChanged` and `switchMap` so typing fast or searching twice doesn't fire extra requests and old responses get cancelled. `forkJoin` gets the current weather and forecast at the same time.
- `useState` for the data, loading/error state, units, selected day and recent searches
- `useEffect` to subscribe to the RxJS stream when the page loads (and unsubscribe on unmount), and to save settings to localStorage
- Props to pass the data down to the components

Folder layout:

```
src/
  App.jsx                    main page
  index.css                  styles and weather themes
  components/
    SearchBar.jsx
    CurrentWeather.jsx
    WeatherDetails.jsx
    Forecast.jsx
    WeatherIcon.jsx
  hooks/useWeather.js        RxJS stream -> React state
  services/weatherService.js API calls
  utils/format.js            unit conversion, dates, picking the theme
```

## Running it locally

You need Node and an OpenWeatherMap API key (sign up at openweathermap.org, the key can take a little while to activate).

```bash
git clone https://github.com/YashZinzuvadiya/101475983_comp3123_labtest2.git
cd 101475983_comp3123_labtest2
npm install
cp .env.example .env
```

Put your key in `.env`:

```
VITE_OWM_API_KEY=your_key_here
```

Then run `npm run dev` and open http://localhost:5173.

## Deployment

Deployed on Vercel. The `VITE_OWM_API_KEY` variable is set in the Vercel project settings, and it redeploys when I push to `main`.

## Screenshots

**Home page** – Toronto loads by default. The theme matches the current weather.

![Home](screenshots/01-home.png)

**Weather details** – all the values from the API response.

![Details](screenshots/02-details.png)

**Forecast** – clicking Friday shows its 3-hour forecast.

![Forecast](screenshots/03-forecast.png)

**Searching another city** – London, with the recent searches showing under the search bar.

![Search](screenshots/04-search.png)

**Fahrenheit** – switching to °F converts all temperatures and wind speeds to mph.

![Fahrenheit](screenshots/05-fahrenheit.png)

**City not found** – searching a city that doesn't exist shows an error but keeps the last result.

![Error](screenshots/06-error.png)

**Mobile** – the layout stacks into one column on small screens.

![Mobile](screenshots/07-mobile.png)

**Postman** – testing the current weather endpoint for Toronto (key hidden).

![Postman](screenshots/08-postman.png)

## Notes

- Times are shown in the searched city's timezone, using the `timezone` offset from the API.
- The free forecast endpoint gives data every 3 hours for 5 days, so I grouped it by day and used the min/max temps and the icon closest to midday.
- `.env` is in `.gitignore` so the key isn't in the repo. Since this is a frontend-only app, the key can still be seen in the browser's network tab, which is fine for a free key.
