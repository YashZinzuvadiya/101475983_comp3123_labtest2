import {
  WiBarometer,
  WiCloud,
  WiDirectionDown,
  WiDirectionUp,
  WiFog,
  WiHumidity,
  WiRaindrop,
  WiSnowflakeCold,
  WiStrongWind,
  WiSunrise,
  WiSunset,
  WiThermometer,
  WiWindy,
} from 'react-icons/wi';
import { degToCompass, formatSpeed, formatTemp, formatTime } from '../utils/format';

/** Grid of every metric in the /weather response. Props: data, unit */
export default function WeatherDetails({ data, unit }) {
  const { main, wind, clouds, visibility, sys, timezone, rain, snow } = data;

  const rows = [
    { label: 'Feels like', value: formatTemp(main.feels_like, unit), Icon: WiThermometer },
    { label: 'Humidity', value: `${main.humidity} %`, Icon: WiHumidity, bar: main.humidity },
    {
      label: 'Wind',
      value: `${formatSpeed(wind.speed, unit)} ${degToCompass(wind.deg ?? 0)}`,
      Icon: WiStrongWind,
      arrow: wind.deg,
    },
    wind.gust != null && { label: 'Wind gust', value: formatSpeed(wind.gust, unit), Icon: WiWindy },
    { label: 'Air pressure', value: `${main.pressure} hPa`, Icon: WiBarometer },
    main.sea_level != null && { label: 'Sea level', value: `${main.sea_level} hPa`, Icon: WiBarometer },
    main.grnd_level != null && { label: 'Ground level', value: `${main.grnd_level} hPa`, Icon: WiBarometer },
    { label: 'Cloud cover', value: `${clouds.all} %`, Icon: WiCloud, bar: clouds.all },
    visibility != null && { label: 'Visibility', value: `${(visibility / 1000).toFixed(1)} km`, Icon: WiFog },
    { label: 'Max temp', value: formatTemp(main.temp_max, unit), Icon: WiDirectionUp },
    { label: 'Min temp', value: formatTemp(main.temp_min, unit), Icon: WiDirectionDown },
    rain?.['1h'] != null && { label: 'Rain (1h)', value: `${rain['1h']} mm`, Icon: WiRaindrop },
    snow?.['1h'] != null && { label: 'Snow (1h)', value: `${snow['1h']} mm`, Icon: WiSnowflakeCold },
    { label: 'Sunrise', value: formatTime(sys.sunrise, timezone), Icon: WiSunrise },
    { label: 'Sunset', value: formatTime(sys.sunset, timezone), Icon: WiSunset },
  ].filter(Boolean);

  return (
    <section className="details card" aria-label="Weather details">
      {rows.map(({ label, value, Icon, arrow, bar }) => (
        <div className="stat" key={label}>
          <Icon className="stat__icon" aria-hidden="true" />
          <span className="stat__label">{label}</span>
          <span className="stat__value">
            {arrow != null && (
              <WiDirectionUp
                className="stat__arrow"
                style={{ transform: `rotate(${arrow + 180}deg)` }}
                aria-hidden="true"
              />
            )}
            {value}
          </span>
          {bar != null && (
            <span className="stat__bar" aria-hidden="true">
              <span style={{ width: `${bar}%` }} />
            </span>
          )}
        </div>
      ))}
    </section>
  );
}
