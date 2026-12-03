import { iconUrl } from '../services/weatherService';

/** OpenWeatherMap condition icon. Props: code ("10d"), alt, size ("2x" | "4x"), className */
export default function WeatherIcon({ code, alt, size = '2x', className = '' }) {
  return (
    <img
      className={`wicon ${className}`}
      src={iconUrl(code, size)}
      alt={alt}
      title={alt}
      loading="lazy"
    />
  );
}
