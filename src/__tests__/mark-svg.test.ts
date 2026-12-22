import { describe, expect, test } from 'bun:test';
import {
  generatePolicySvg,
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

  test('size option is reflected in SVG attributes', async () => {
    const bytes = await toKindMarkBytes('policy', 'content-said');
    const svg = generatePolicySvg(bytes, { size: 64 });
    expect(svg).toContain('width="64"');
    expect(svg).toContain('height="64"');
  });
});
