import { useEffect, useState } from 'react';
import { withSearchParam } from '../lib/searchParams';

export interface Codec<T> {
  /** Returns undefined when the stored value is unusable. */
  parse: (raw: string) => T | undefined;
  serialize: (value: T) => string;
}

export const booleanCodec: Codec<boolean> = {
  parse: (raw) => (raw === 'true' ? true : raw === 'false' ? false : undefined),
  serialize: (value) => String(value),
};

function setSearchParam(name: string, value: string | null) {
  const search = withSearchParam(window.location.search, name, value);
  if (search === window.location.search) return;
  const { pathname, hash } = window.location;
  history.replaceState(history.state, '', pathname + search + hash);
}

/**
 * Like useState, but the initial value is read from localStorage and every
 * update is written back to it. The default is not stored until it is changed.
 *
 * With `param`, the value is also mirrored in that query parameter while the
 * component is mounted, so the URL can be shared, and a usable value found
 * there on load takes precedence over localStorage.
 */
export function usePersistentState<T>(
  key: string,
  initial: () => T,
  codec: Codec<T>,
  param?: string,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    if (param !== undefined) {
      const raw = new URLSearchParams(window.location.search).get(param);
      const parsed = raw === null ? undefined : codec.parse(raw);
      if (parsed !== undefined) return parsed;
    }
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const parsed = codec.parse(raw);
      if (parsed !== undefined) return parsed;
      localStorage.removeItem(key);
    }
    return initial();
  });

  const serialized = codec.serialize(value);
  useEffect(() => {
    if (param !== undefined) setSearchParam(param, serialized);
  }, [param, serialized]);
  useEffect(() => {
    if (param !== undefined) return () => setSearchParam(param, null);
  }, [param]);

  const setAndStore = (next: T) => {
    localStorage.setItem(key, codec.serialize(next));
    setValue(next);
  };

  return [value, setAndStore];
}
