import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { withSearchParam } from '../src/lib/searchParams';

describe('withSearchParam', () => {
  it('adds a parameter', () => {
    assert.equal(withSearchParam('', 'lat', '-19.92'), '?lat=-19.92');
    assert.equal(withSearchParam('?a=1', 'b', '2'), '?a=1&b=2');
  });

  it('replaces a parameter in place', () => {
    assert.equal(withSearchParam('?a=1&b=2', 'a', '3'), '?a=3&b=2');
  });

  it('removes a parameter', () => {
    assert.equal(withSearchParam('?a=1&b=2', 'a', null), '?b=2');
    assert.equal(withSearchParam('?a=1', 'a', null), '');
  });

  it('leaves colons and slashes readable', () => {
    assert.equal(
      withSearchParam('', 'date', '2024-07-01T15:00:00.000Z'),
      '?date=2024-07-01T15:00:00.000Z',
    );
    assert.equal(
      withSearchParam('', 'tz', 'America/Sao_Paulo'),
      '?tz=America/Sao_Paulo',
    );
  });

  it('escapes characters that would change the meaning of the query', () => {
    const search = withSearchParam('', 'tz', 'Etc/GMT+3 &x=1');
    assert.equal(search, '?tz=Etc/GMT%2B3%20%26x%3D1');
    assert.equal(new URLSearchParams(search).get('tz'), 'Etc/GMT+3 &x=1');
  });
});
