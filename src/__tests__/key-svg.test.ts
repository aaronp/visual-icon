import { describe, expect, it } from 'bun:test';
import { generateKeySvg, toKeyBytes } from '../key-svg';

describe('toKeyBytes', () => {
  // string input: SHA-256 hashes the string to 32 bytes
  it('returns 32 bytes from a string', async () => {
    const bytes = await toKeyBytes('hello');
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBe(32);
  });

  // Uint8Array input >= 32 bytes: takes the first 32
  it('slices Uint8Array to 32 bytes when longer', async () => {
    const input = new Uint8Array(64).fill(0xab);
    const bytes = await toKeyBytes(input);
    expect(bytes.length).toBe(32);
    expect(bytes[0]).toBe(0xab);
  });

  // Uint8Array input < 32 bytes: hashes to get 32
  it('hashes short Uint8Array to 32 bytes', async () => {
    const input = new Uint8Array([1, 2, 3]);
    const bytes = await toKeyBytes(input);
    expect(bytes.length).toBe(32);
  });

  // determinism: same input always produces same output
  it('is deterministic for string input', async () => {
    const a = await toKeyBytes('test-key-abc');
    const b = await toKeyBytes('test-key-abc');
    expect(a).toEqual(b);
  });
});

describe('generateKeySvg', () => {
  // determinism: same bytes always produce the same SVG
  it('produces identical SVG for the same bytes', async () => {
    const bytes = await toKeyBytes('deterministic-test');
    const svg1 = generateKeySvg(bytes);
    const svg2 = generateKeySvg(bytes);
    expect(svg1).toBe(svg2);
  });

  // uniqueness: different bytes produce different SVGs
  it('produces different SVGs for different bytes', async () => {
    const a = await toKeyBytes('key-alpha');
    const b = await toKeyBytes('key-beta');
    expect(generateKeySvg(a)).not.toBe(generateKeySvg(b));
  });

  // structure: output is valid SVG markup
  it('returns an SVG element with correct viewBox', async () => {
    const bytes = await toKeyBytes('structure-test');
    const svg = generateKeySvg(bytes);
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox="0 0 224 370"');
    expect(svg).toContain('</svg>');
  });

  // size: width/height attributes reflect the size option
  it('applies size option to width and scales height proportionally', async () => {
    const bytes = await toKeyBytes('size-test');
    const svg = generateKeySvg(bytes, { size: 100 });
    expect(svg).toContain('width="100"');
    expect(svg).toContain('height="165"');
  });

  // rotation: transform reflects the rotation option
  it('applies rotation to the transform', async () => {
    const bytes = await toKeyBytes('rotation-test');
    const svg = generateKeySvg(bytes, { rotation: 90 });
    expect(svg).toContain('rotate(90 112 185)');
  });

  // defaults: size=48 and rotation=0
  it('uses default size=48 and rotation=0', async () => {
    const bytes = await toKeyBytes('defaults-test');
    const svg = generateKeySvg(bytes);
    expect(svg).toContain('width="48"');
    expect(svg).toContain('rotate(0 112 185)');
  });
});
