/**
 * Returns `search` (a query string, with or without the leading `?`) with the
 * parameter `name` set to `value`, or removed when `value` is null. An
 * existing parameter keeps its place.
 */
export function withSearchParam(
  search: string,
  name: string,
  value: string | null,
): string {
  const params = new URLSearchParams(search);
  if (value === null) params.delete(name);
  else params.set(name, value);
  return stringifySearchParams(params);
}

// URLSearchParams escapes ':' and '/', which a query may hold as they are:
// leaving them makes shared links with dates and time zones readable.
function stringifySearchParams(params: URLSearchParams): string {
  const encode = (s: string) =>
    encodeURIComponent(s).replace(/%3A/g, ':').replace(/%2F/g, '/');
  const query = [...params]
    .map(([name, value]) => `${encode(name)}=${encode(value)}`)
    .join('&');
  return query && `?${query}`;
}
