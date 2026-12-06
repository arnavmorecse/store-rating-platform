import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

// Waits until the user stops typing before passing the value on.
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// Column sort state: clicking the same column flips direction, a new column starts ascending.
export function useSort(initialKey, initialOrder = 'asc') {
  const [sort, setSort] = useState({ sortBy: initialKey, order: initialOrder });
  const toggle = useCallback(
    (key) =>
      setSort((s) =>
        s.sortBy === key
          ? { sortBy: key, order: s.order === 'asc' ? 'desc' : 'asc' }
          : { sortBy: key, order: 'asc' }
      ),
    []
  );
  return [sort, toggle];
}

/**
 * Fetches a list endpoint whenever filters or sort change.
 * Sorting and filtering happen in SQL on the server, so this stays fast with many rows.
 */
export function useList(path, params, pick) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const key = JSON.stringify(params);

  const load = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api(path, { params: JSON.parse(key) })
      .then((res) => !cancelled && setState({ data: pick(res), error: '', loading: false }))
      .catch((err) => !cancelled && setState({ data: null, error: err.message, loading: false }));
    return () => {
      cancelled = true; // ignore responses that arrive after a newer request
    };
    // `pick` is expected to be a stable function defined outside the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, key]);

  useEffect(load, [load]);

  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: updater(s.data) })),
    []
  );
  return { ...state, setData, reload: load };
}
