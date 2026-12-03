import { useEffect, useMemo, useRef, useState } from 'react';
import { Subject, merge } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  switchMap,
  startWith,
} from 'rxjs/operators';
import { getWeather$, hasApiKey } from '../services/weatherService';

const sameQuery = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * React hook that wires an RxJS search stream to component state.
 *
 *  - `search(query)` pushes a city name (or {lat, lon}) into a Subject.
 *  - The stream trims / de-duplicates input, debounces rapid calls and uses
 *    switchMap so only the latest request's result is ever shown.
 *  - useEffect subscribes on mount and unsubscribes on unmount (cleanup).
 */
export default function useWeather(initialCity, onSuccess) {
  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const search$ = useMemo(() => new Subject(), []);
  const refresh$ = useMemo(() => new Subject(), []);

  const [state, setState] = useState({
    loading: hasApiKey,
    current: null,
    forecast: null,
    error: hasApiKey ? null : 'Missing API key. Add VITE_OWM_API_KEY to your .env file.',
  });

  useEffect(() => {
    if (!hasApiKey) return undefined;

    const query$ = search$.pipe(
      map((q) => (typeof q === 'string' ? q.trim() : q)),
      filter((q) => (typeof q === 'string' ? q.length > 0 : q && q.lat != null)),
      startWith(initialCity),
      debounceTime(250),
      distinctUntilChanged(sameQuery),
    );

    // refresh$ re-fetches the last query even though it is not "distinct".
    let lastQuery = initialCity;
    const subscription = merge(
      query$,
      refresh$.pipe(map(() => lastQuery)),
    )
      .pipe(
        switchMap((query) => {
          lastQuery = query;
          setState((s) => ({ ...s, loading: true, error: null }));
          return getWeather$(query);
        }),
      )
      .subscribe((result) => {
        if (!result.error) onSuccessRef.current?.(result.current);
        setState((s) =>
          result.error
            ? { ...s, loading: false, error: result.error } // keep last good data on screen
            : { loading: false, error: null, current: result.current, forecast: result.forecast },
        );
      });

    return () => subscription.unsubscribe();
  }, [search$, refresh$, initialCity]);

  return {
    ...state,
    search: (q) => search$.next(q),
    refresh: () => refresh$.next(),
  };
}
