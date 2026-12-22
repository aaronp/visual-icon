import { describe, expect, test } from 'bun:test';
import { parseIconQuery } from '../query';

describe('parseIconQuery', () => {
  test('type and value, default size', () => {
    // call out our method under test
    expect(parseIconQuery('?type=key&value=abc')).toEqual({ type: 'key', value: 'abc', size: 48 });
  });

  test('decodes value and reads size', () => {
    expect(parseIconQuery('?type=policy&value=a%20b&size=200')).toEqual({ type: 'policy', value: 'a b', size: 200 });
  });

  test('unknown type, missing or empty value, or no query → null', () => {
    for (const q of ['?type=nope&value=x', '?type=key', '?type=key&value=', '']) {
      expect(parseIconQuery(q)).toBeNull();
    }
  });

  test('bad size falls back to 48', () => {
    for (const size of ['abc', '-5', '0']) {
      expect(parseIconQuery(`?type=schema&value=x&size=${size}`)?.size).toBe(48);
    }
  });
});
