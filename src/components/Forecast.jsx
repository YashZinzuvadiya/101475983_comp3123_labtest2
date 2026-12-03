import { WiRaindrop } from 'react-icons/wi';
import WeatherIcon from './WeatherIcon';
import { capitalize, cityDate, formatTemp, formatTime, weekday } from '../utils/format';

/**
 * Daily forecast strip (click a day) + 3-hourly breakdown for the selected day.
 * Props: forecast, days, selectedKey, onSelect(key), unit
 */
export default function Forecast({ forecast, days, selectedKey, onSelect, unit }) {
  const tz = forecast.city.timezone;
  const hours = forecast.list.filter(
    (item) => cityDate(item.dt, tz).toISOString().slice(0, 10) === selectedKey,
  );

  return (
    <section className="forecast card" aria-label="Forecast">
      <div className="forecast__head">
        <h3>5-Day Forecast</h3>
        <span className="muted">Tap a day for hourly details</span>
      </div>

      <div className="days" role="tablist">
        {days.map((d, i) => (
          <button
            key={d.key}
            type="button"
            role="tab"
            aria-selected={d.key === selectedKey}
            className={`day ${d.key === selectedKey ? 'day--active' : ''}`}
            onClick={() => onSelect(d.key)}
          >
            <span className="day__name">{i === 0 ? 'Today' : weekday(d.dt, tz)}</span>
            <WeatherIcon code={d.weather.icon} alt={d.weather.description} />
            <span className="day__max">{formatTemp(d.max, unit, false)}</span>
            <span className="day__min">{formatTemp(d.min, unit, false)}</span>
            {d.pop > 0.1 && <span className="day__pop"><WiRaindrop aria-hidden="true" />{Math.round(d.pop * 100)}%</span>}
          </button>
        ))}
      </div>

      <div className="hours">
        {hours.map((h) => (
          <div className="hour" key={h.dt}>
            <span className="hour__time">{formatTime(h.dt, tz)}</span>
            <WeatherIcon code={h.weather[0].icon} alt={h.weather[0].description} />
            <span className="hour__temp">{formatTemp(h.main.temp, unit, false)}</span>
            <span className="hour__desc">{capitalize(h.weather[0].description)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
