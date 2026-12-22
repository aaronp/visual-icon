import { expect, test } from 'bun:test';

test('library imports without a DOM (Node/Bun/SSR/workers)', () => {
  // setup: a fresh process with no DOM globals (other test files register happy-dom)
  const entry = new URL('../index.ts', import.meta.url).pathname;

  // call out our method under test: importing the package entry
  const r = Bun.spawnSync(['bun', '-e', `const m = await import(${JSON.stringify(entry)}); console.log(typeof m.generateKeySvg)`], {
    env: { ...Bun.env, BUN_TMPDIR: Bun.env.TMPDIR },
  });

  // the generators load and nothing touches HTMLElement
  expect(r.stderr.toString()).toBe('');
  expect(r.stdout.toString().trim()).toBe('function');
});
