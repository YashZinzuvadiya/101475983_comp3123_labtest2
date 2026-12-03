import { MdLocationOn } from 'react-icons/md';
import WeatherIcon from './WeatherIcon';
import { capitalize, formatLongDate, formatTemp, formatTime, weekday } from '../utils/format';

/** Hero card: day, date, location, big icon, temperature and condition. Props: data, unit */
export default function CurrentWeather({ data, unit }) {
  const { name, sys, dt, timezone, main, weather, coord } = data;
  const condition = weather[0];

  return (
    <section className="hero card">
      <div className="hero__top">
        <h2 className="hero__day">{weekday(dt, timezone, 'long')}</h2>
        <p className="hero__date">{formatLongDate(dt, timezone)}</p>
        <p className="hero__place">
          <MdLocationOn className="hero__pin" aria-hidden="true" /> {name}, {sys.country}
        </p>
        <p className="hero__meta">
          Local time {formatTime(dt, timezone)} · {coord.lat.toFixed(2)}°, {coord.lon.toFixed(2)}°
        </p>
      </div>

      <WeatherIcon code={condition.icon} alt={condition.description} size="4x" className="hero__icon" />

      <div className="hero__bottom">
        <p className="hero__temp">{formatTemp(main.temp, unit)}</p>
        <p className="hero__cond">{condition.main}</p>
        <p className="hero__desc">
          {capitalize(condition.description)} · Feels like {formatTemp(main.feels_like, unit)}
        </p>
        <p className="hero__range">
          H: {formatTemp(main.temp_max, unit, false)} &nbsp; L: {formatTemp(main.temp_min, unit, false)}
        </p>
      </div>
    </section>
  );
}
