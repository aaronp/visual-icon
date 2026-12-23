import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { generateKeySvg, toKeyBytes } from '../key-svg';
import { generateCircleSvg, generatePolicySvg, generatePolygonSvg, generateSchemaSvg, generateSquareSvg, toKindMarkBytes } from '../mark-svg';

beforeAll(async () => {
  GlobalRegistrator.register();
  // elements extend HTMLElement, so import only once the DOM globals exist
  await import('../elements');
});
afterAll(() => GlobalRegistrator.unregister());

async function eventually(check: () => void, ms = 1000): Promise<void> {
  const end = Date.now() + ms;
  for (;;) {
    try {
      return check();
    } catch (e) {
      if (Date.now() > end) throw e;
      await new Promise((r) => setTimeout(r, 5));
    }
  }
}

function mount(html: string): Element {
  document.body.innerHTML = html;
  return document.body.firstElementChild!;
}

// innerHTML re-serialises (e.g. <stop/> -> <stop></stop>), so compare against the DOM-normalised form
function dom(svg: string): string {
  const d = document.createElement('div');
  d.innerHTML = svg;
  return d.innerHTML;
}

const keySvg = async (v: string, size = 48) => dom(generateKeySvg(await toKeyBytes(v), { size, rotation: 0 }));

describe('visual icon elements', () => {
  test('visual-key renders the same SVG as generateKeySvg', async () => {
    // setup: mount a key element
    const el = mount('<visual-key value="alice" size="32"></visual-key>');

    // the element should render exactly the generator output
    const expected = await keySvg('alice', 32);
    await eventually(() => expect(el.innerHTML).toBe(expected));
  });

  test('schema and policy use kind-scoped bytes', async () => {
    // setup: mount schema and policy elements with the same value
    document.body.innerHTML = '<visual-schema value="x"></visual-schema><visual-policy value="x"></visual-policy>';
    const [schema, policy] = [...document.body.children];

    // each should match its kind-scoped generator output
    const s = dom(generateSchemaSvg(await toKindMarkBytes('schema', 'x'), { size: 48 }));
    const p = dom(generatePolicySvg(await toKindMarkBytes('policy', 'x'), { size: 48 }));
    await eventually(() => {
      expect(schema!.innerHTML).toBe(s);
      expect(policy!.innerHTML).toBe(p);
    });
  });

  test('circle and square use kind-scoped bytes', async () => {
    // setup: mount both shapes with the same value
    document.body.innerHTML = '<visual-circle value="x"></visual-circle><visual-square value="x"></visual-square>';
    const [circle, square] = [...document.body.children];

    // each should match its kind-scoped generator output
    const c = dom(generateCircleSvg(await toKindMarkBytes('circle', 'x'), { size: 48 }));
    const s = dom(generateSquareSvg(await toKindMarkBytes('square', 'x'), { size: 48 }));
    await eventually(() => {
      expect(circle!.innerHTML).toBe(c);
      expect(square!.innerHTML).toBe(s);
    });
  });

  test('polygon re-renders when max-sides changes', async () => {
    // setup: a polygon limited to triangles
    const bytes = await toKindMarkBytes('polygon', 'x');
    const el = mount('<visual-polygon value="x" max-sides="3"></visual-polygon>');
    await eventually(() => expect(el.innerHTML).toBe(dom(generatePolygonSvg(bytes, { maxSides: 3 }))));

    // call out our method under test: raise the limit
    el.setAttribute('max-sides', '200');
    await eventually(() => expect(el.innerHTML).toBe(dom(generatePolygonSvg(bytes, { maxSides: 200 }))));
  });

  test('re-renders on attribute change', async () => {
    // setup: render with "a"
    const el = mount('<visual-key value="a"></visual-key>');
    const a = await keySvg('a');
    await eventually(() => expect(el.innerHTML).toBe(a));

    // call out our method under test: change the attribute
    el.setAttribute('value', 'b');

    // the element shows the new value
    const b = await keySvg('b');
    await eventually(() => expect(el.innerHTML).toBe(b));
  });

  test('last value wins when changed quickly', async () => {
    // setup + method under test: two synchronous changes
    const el = mount('<visual-key value="a"></visual-key>');
    el.setAttribute('value', 'b');

    // once settled, the element shows "b", never a stale "a"
    const b = await keySvg('b');
    await eventually(() => expect(el.innerHTML).toBe(b));
    await new Promise((r) => setTimeout(r, 30));
    expect(el.innerHTML).toBe(b);
  });

  test('missing value renders nothing', async () => {
    // setup + method under test: no value attribute
    const el = mount('<visual-key></visual-key>');

    // nothing rendered, nothing thrown
    await new Promise((r) => setTimeout(r, 30));
    expect(el.innerHTML).toBe('');
  });

  test('invalid size falls back to 48', async () => {
    // setup + method under test: non-numeric size
    const el = mount('<visual-key value="a" size="abc"></visual-key>');

    // renders at the default size
    const a = await keySvg('a', 48);
    await eventually(() => expect(el.innerHTML).toBe(a));
  });
});
