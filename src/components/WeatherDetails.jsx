import { degToCompass, formatSpeed, formatTemp, formatTime } from '../utils/format';

/** Grid of every metric in the /weather response. Props: data, unit */
export default function WeatherDetails({ data, unit }) {
  const { main, wind, clouds, visibility, sys, timezone, rain, snow } = data;

  const rows = [
    { label: 'Feels like', value: formatTemp(main.feels_like, unit), icon: '🌡️' },
    { label: 'Humidity', value: `${main.humidity} %`, icon: '💧', bar: main.humidity },
    {
      label: 'Wind',
      value: `${formatSpeed(wind.speed, unit)} ${degToCompass(wind.deg ?? 0)}`,
      icon: '🧭',
      arrow: wind.deg,
    },
    wind.gust != null && { label: 'Wind gust', value: formatSpeed(wind.gust, unit), icon: '🌬️' },
    { label: 'Air pressure', value: `${main.pressure} hPa`, icon: '⏲️' },
    main.sea_level != null && { label: 'Sea level', value: `${main.sea_level} hPa`, icon: '🌊' },
    main.grnd_level != null && { label: 'Ground level', value: `${main.grnd_level} hPa`, icon: '⛰️' },
    { label: 'Cloud cover', value: `${clouds.all} %`, icon: '☁️', bar: clouds.all },
    visibility != null && { label: 'Visibility', value: `${(visibility / 1000).toFixed(1)} km`, icon: '👁️' },
    { label: 'Max temp', value: formatTemp(main.temp_max, unit), icon: '🔺' },
    { label: 'Min temp', value: formatTemp(main.temp_min, unit), icon: '🔻' },
    rain?.['1h'] != null && { label: 'Rain (1h)', value: `${rain['1h']} mm`, icon: '🌧️' },
    snow?.['1h'] != null && { label: 'Snow (1h)', value: `${snow['1h']} mm`, icon: '❄️' },
    { label: 'Sunrise', value: formatTime(sys.sunrise, timezone), icon: '🌅' },
    { label: 'Sunset', value: formatTime(sys.sunset, timezone), icon: '🌇' },
  ].filter(Boolean);

  return (
    <section className="details card" aria-label="Weather details">
      {rows.map((r) => (
        <div className="stat" key={r.label}>
          <span className="stat__icon" aria-hidden="true">{r.icon}</span>
          <span className="stat__label">{r.label}</span>
          <span className="stat__value">
            {r.arrow != null && (
              <span className="stat__arrow" style={{ transform: `rotate(${r.arrow + 180}deg)` }} aria-hidden="true">
                ↑
              </span>
            )}
            {r.value}
          </span>
          {r.bar != null && (
            <span className="stat__bar" aria-hidden="true">
              <span style={{ width: `${r.bar}%` }} />
            </span>
          )}
        </div>
      ))}
    </section>
  );
}
