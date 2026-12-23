import { describe, expect, test } from 'bun:test';
import {
  generatePolicySvg,
  generatePolygonSvg,
  generateSchemaSvg,
  toKindMarkBytes,
} from '../mark-svg.js';

describe('visual-mark-svg', () => {
  test('same kind+seed yields identical SVG', async () => {
    // setup: fixed SAID seed
    const seed = 'ESaid000000000000000000000000000000000000000';
    const a = await toKindMarkBytes('schema', seed);
    const b = await toKindMarkBytes('schema', seed);

    // call out our method under test
    expect(generateSchemaSvg(a, { size: 32 })).toBe(generateSchemaSvg(b, { size: 32 }));
  });

  test('schema and policy prefixes diverge for the same seed', async () => {
    // setup: same public seed string under both kinds
    const seed = 'ESaid000000000000000000000000000000000000000';
    const schemaBytes = await toKindMarkBytes('schema', seed);
    const policyBytes = await toKindMarkBytes('policy', seed);

    // marks must not collide across kinds
    expect(generateSchemaSvg(schemaBytes)).not.toBe(generatePolicySvg(policyBytes));
    expect([...schemaBytes]).not.toEqual([...policyBytes]);
  });

  test('different seeds produce different schema SVGs', async () => {
    const a = await toKindMarkBytes('schema', 'seed-a');
    const b = await toKindMarkBytes('schema', 'seed-b');
    expect(generateSchemaSvg(a)).not.toBe(generateSchemaSvg(b));
  });

  test('polygon side count spans 3..maxSides and bad limits are safe', () => {
    // setup: every possible value of the byte that picks the side count
    const sides = (last: number, maxSides?: number) => {
      const svg = generatePolygonSvg(new Uint8Array(32).fill(last, 31), { maxSides });
      return svg.match(/points="([^"]+)"/)![1]!.split(' ').length;
    };
    const counts = (max?: number) => [...new Set(Array.from({ length: 256 }, (_, b) => sides(b, max)))].sort((a, b) => a - b);

    // all counts up to the limit are reachable, none beyond it
    expect(counts(6)).toEqual([3, 4, 5, 6]);
    expect(counts(3)).toEqual([3]);

    // too small clamps to a triangle; missing or NaN uses the default of 8
    expect(counts(1)).toEqual([3]);
    expect(counts(-5)).toEqual([3]);
    expect(counts()).toEqual([3, 4, 5, 6, 7, 8]);
    expect(counts(NaN)).toEqual(counts());
  });

  test('size option is reflected in SVG attributes', async () => {
    const bytes = await toKindMarkBytes('policy', 'content-said');
    const svg = generatePolicySvg(bytes, { size: 64 });
    expect(svg).toContain('width="64"');
    expect(svg).toContain('height="64"');
  });
});
