import { useState } from 'react';
import { MdMyLocation, MdSearch } from 'react-icons/md';

/**
 * Search input + "use my location" button + recent-search chips.
 * Props: onSearch(query), recent (string[]), loading (bool)
 */
export default function SearchBar({ onSearch, recent, loading }) {
  const [text, setText] = useState('');
  const [geoError, setGeoError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (text.trim()) onSearch(text);
  };

  const locate = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onSearch({ lat: coords.latitude, lon: coords.longitude }),
      () => setGeoError('Location permission denied.'),
    );
  };

  return (
    <div className="search">
      <form className="search__form" onSubmit={submit} role="search">
        <MdSearch className="search__icon" aria-hidden="true" />
        <input
          className="search__input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search a city, e.g. Toronto or Paris,FR"
          aria-label="City name"
        />
        <button className="search__btn" type="submit" disabled={loading}>
          {loading ? 'Loading…' : 'Search'}
        </button>
        <button className="search__geo" type="button" onClick={locate} title="Use my location" aria-label="Use my location">
          <MdMyLocation aria-hidden="true" />
        </button>
      </form>
      {geoError && <p className="search__hint">{geoError}</p>}
      {recent.length > 0 && (
        <div className="chips" aria-label="Recent searches">
          {recent.map((city) => (
            <button key={city} type="button" className="chip" onClick={() => onSearch(city)}>
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
