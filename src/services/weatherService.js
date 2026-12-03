import axios from 'axios';
import { forkJoin, from, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

const API_KEY = import.meta.env.VITE_OWM_API_KEY;
const BASE_URL = import.meta.env.VITE_OWM_BASE_URL || 'https://api.openweathermap.org/data/2.5';

export const hasApiKey = Boolean(API_KEY && !API_KEY.startsWith('your_'));

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

/** OpenWeatherMap icon URL, e.g. https://openweathermap.org/img/wn/10d@2x.png */
export const iconUrl = (code, size = '2x') =>
  `https://openweathermap.org/img/wn/${code}@${size}.png`;

/** Builds the query params for a "city name" or "lat/lon" lookup. */
const toParams = (query) =>
  typeof query === 'string'
    ? { q: query, appid: API_KEY }
    : { lat: query.lat, lon: query.lon, appid: API_KEY };

// Current weather: GET /weather?q={city}&appid={key}  (temperatures in Kelvin, converted in the UI)
const fetchCurrent$ = (query) =>
  from(api.get('/weather', { params: toParams(query) })).pipe(map((res) => res.data));

// 5 day / 3 hour forecast: GET /forecast?q={city}&appid={key}
const fetchForecast$ = (query) =>
  from(api.get('/forecast', { params: toParams(query) })).pipe(map((res) => res.data));

const friendlyError = (err) => {
  const status = err?.response?.status;
  if (status === 404) return 'City not found. Check the spelling and try again.';
  if (status === 401) return 'Invalid API key. Check VITE_OWM_API_KEY in your .env file.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  return err?.message || 'Something went wrong while fetching the weather.';
};

/**
 * Returns an Observable that emits { current, forecast, error }.
 * Both endpoints are requested in parallel with forkJoin; errors are turned
 * into a value so the outer search stream never dies.
 */
export const getWeather$ = (query) =>
  forkJoin({ current: fetchCurrent$(query), forecast: fetchForecast$(query) }).pipe(
    map((data) => ({ ...data, error: null })),
    catchError((err) => of({ current: null, forecast: null, error: friendlyError(err) })),
  );
