// OpenWeatherMap returns Kelvin by default (no `units` param), so convert here.
export const convertTemp = (kelvin, unit) =>
  unit === 'C' ? kelvin - 273.15 : ((kelvin - 273.15) * 9) / 5 + 32;

export const formatTemp = (kelvin, unit, withUnit = true) =>
  `${Math.round(convertTemp(kelvin, unit))}°${withUnit ? unit : ''}`;

export const formatSpeed = (ms, unit) =>
  unit === 'C' ? `${(ms * 3.6).toFixed(1)} km/h` : `${(ms * 2.23694).toFixed(1)} mph`;

const DIRECTIONS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const degToCompass = (deg) => DIRECTIONS[Math.round(deg / 22.5) % 16];

/**
 * Returns a Date whose UTC fields equal the city's local wall-clock time.
 * `timezone` is the shift in seconds from UTC supplied by the API.
 */
export const cityDate = (unixSeconds, timezone) => new Date((unixSeconds + timezone) * 1000);

export const formatTime = (unixSeconds, timezone) =>
  cityDate(unixSeconds, timezone).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });

export const formatLongDate = (unixSeconds, timezone) =>
  cityDate(unixSeconds, timezone).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const weekday = (unixSeconds, timezone, style = 'short') =>
  cityDate(unixSeconds, timezone).toLocaleDateString('en-US', { weekday: style, timeZone: 'UTC' });

export const capitalize = (text = '') => text.replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Picks a theme from the weather condition id (see
 * https://openweathermap.org/weather-conditions) and the day/night icon suffix.
 */
export const themeFor = (weather) => {
  if (!weather) return 'clear-day';
  const { id, icon } = weather;
  const night = icon?.endsWith('n');
  if (id >= 200 && id < 300) return 'thunder';
  if (id >= 300 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id >= 700 && id < 800) return 'mist';
  if (id === 800) return night ? 'clear-night' : 'clear-day';
  return night ? 'clouds-night' : 'clouds';
};

/**
 * Collapses the 3-hourly forecast list into one entry per local day with
 * min / max temperature and the icon closest to midday.
 */
export const dailyForecast = (forecast) => {
  if (!forecast) return [];
  const tz = forecast.city.timezone;
  const days = new Map();

  forecast.list.forEach((item) => {
    const local = cityDate(item.dt, tz);
    const key = local.toISOString().slice(0, 10);
    const hour = local.getUTCHours();
    const day = days.get(key) || { key, dt: item.dt, min: Infinity, max: -Infinity, pop: 0, pick: null };
    day.min = Math.min(day.min, item.main.temp_min);
    day.max = Math.max(day.max, item.main.temp_max);
    day.pop = Math.max(day.pop, item.pop ?? 0);
    if (!day.pick || Math.abs(hour - 13) < Math.abs(day.pickHour - 13)) {
      day.pick = item;
      day.pickHour = hour;
    }
    days.set(key, day);
  });

  return [...days.values()].slice(0, 6).map((d) => ({
    key: d.key,
    dt: d.dt,
    min: d.min,
    max: d.max,
    pop: d.pop,
    weather: d.pick.weather[0],
  }));
};
