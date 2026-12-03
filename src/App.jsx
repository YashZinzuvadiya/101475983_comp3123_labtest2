import { useCallback, useEffect, useMemo, useState } from 'react';
import { MdErrorOutline, MdRefresh } from 'react-icons/md';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import WeatherDetails from './components/WeatherDetails';
import Forecast from './components/Forecast';
import useWeather from './hooks/useWeather';
import { dailyForecast, formatTime, themeFor } from './utils/format';

const DEFAULT_CITY = 'Toronto';
const RECENT_KEY = 'skycast.recent';

const loadRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch {
    return [];
  }
};

export default function App() {
  const [unit, setUnit] = useState(() => localStorage.getItem('skycast.unit') || 'C');
  const [recent, setRecent] = useState(loadRecent);
  const [selectedDay, setSelectedDay] = useState(null);

  // Remember the last 5 successfully loaded cities (called from the RxJS subscription).
  const rememberCity = useCallback((data) => {
    const label = `${data.name}, ${data.sys.country}`;
    setRecent((prev) => [label, ...prev.filter((c) => c !== label)].slice(0, 5));
  }, []);

  const { current, forecast, loading, error, search, refresh } = useWeather(DEFAULT_CITY, rememberCity);

  const days = useMemo(() => dailyForecast(forecast), [forecast]);
  const theme = themeFor(current?.weather[0]);
  // Fall back to the first day when the selection is not part of the current forecast.
  const activeDay = days.some((d) => d.key === selectedDay) ? selectedDay : days[0]?.key;

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent]);

  useEffect(() => {
    localStorage.setItem('skycast.unit', unit);
  }, [unit]);

  // Update the browser tab title with the live temperature.
  useEffect(() => {
    if (current) {
      const t = Math.round(unit === 'C' ? current.main.temp - 273.15 : (current.main.temp - 273.15) * 1.8 + 32);
      document.title = `${t}°${unit} ${current.name} · SkyCast`;
    }
  }, [current, unit]);

  return (
    <div className={`app theme-${theme}`}>
      <div className="app__bg" aria-hidden="true" />
      <main className="shell">
        <header className="topbar">
          <h1 className="brand">
            Weather <strong>Forecast</strong>
          </h1>
          <div className="topbar__actions">
            <div className="toggle" role="group" aria-label="Temperature unit">
              {['C', 'F'].map((u) => (
                <button
                  key={u}
                  type="button"
                  className={unit === u ? 'active' : ''}
                  aria-pressed={unit === u}
                  onClick={() => setUnit(u)}
                >
                  °{u}
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn" onClick={refresh} title="Refresh" aria-label="Refresh">
              <MdRefresh aria-hidden="true" />
            </button>
          </div>
        </header>

        <SearchBar onSearch={search} recent={recent} loading={loading} />

        {error && (
          <div className="alert" role="alert">
            <MdErrorOutline className="alert__icon" aria-hidden="true" /> {error}
          </div>
        )}

        {!current && loading && <div className="skeleton card">Fetching the latest weather…</div>}

        {current && (
          <div className={`grid ${loading ? 'is-loading' : ''}`}>
            <CurrentWeather data={current} unit={unit} />
            <WeatherDetails data={current} unit={unit} />
            {forecast && activeDay && (
              <Forecast
                forecast={forecast}
                days={days}
                selectedKey={activeDay}
                onSelect={setSelectedDay}
                unit={unit}
              />
            )}
          </div>
        )}

        <footer className="footer">
          {current && <>Updated {formatTime(current.dt, current.timezone)} local time · </>}
          Data from{' '}
          <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">
            OpenWeatherMap
          </a>{' '}
          · COMP3123 Lab Test 2 · 101475983
        </footer>
      </main>
    </div>
  );
}
