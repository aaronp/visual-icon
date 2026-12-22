import './elements';
import { parseIconQuery } from './query';

const $ = (id: string) => document.getElementById(id)!;
const single = parseIconQuery(location.search);

if (single) {
  // single-icon mode: the page is just the icon
  const el = document.createElement(`visual-${single.type}`);
  el.setAttribute('value', single.value);
  el.setAttribute('size', String(single.size));
  document.body.className = 'single';
  document.body.replaceChildren(el);
} else {
  const input = $('value') as HTMLInputElement;
  const scriptUrl = new URL('./visual-icons.js', location.href).href;

  const update = () => {
    const v = input.value;
    for (const id of ['key', 'schema', 'policy']) $(id).setAttribute('value', v);
    const attr = JSON.stringify(v);
    // user input only ever goes through textContent / href, never innerHTML
    $('usage-element').textContent =
      `<script type="module" src="${scriptUrl}"></script>\n\n` +
      `<visual-key value=${attr} size="48"></visual-key>\n` +
      `<visual-schema value=${attr}></visual-schema>\n` +
      `<visual-policy value=${attr}></visual-policy>`;
    $('usage-lib').textContent =
      `import { generateKeySvg, toKeyBytes, generateSchemaSvg, toKindMarkBytes } from 'visual-icons';\n\n` +
      `const keySvg = generateKeySvg(await toKeyBytes(${attr}), { size: 48 });\n` +
      `const schemaSvg = generateSchemaSvg(await toKindMarkBytes('schema', ${attr}));`;
    $('links').replaceChildren(
      ...['key', 'schema', 'policy'].map((type) => {
        const a = document.createElement('a');
        a.href = `?${new URLSearchParams({ type, value: v, size: '200' })}`;
        a.textContent = a.href;
        const li = document.createElement('li');
        li.append(a);
        return li;
      }),
    );
  };

  input.addEventListener('input', update);
  update();
  $('demo').hidden = false;
}
