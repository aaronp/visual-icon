import './elements';
import { ICON_TYPES, parseIconQuery } from './query';

const $ = (id: string) => document.getElementById(id)!;
const single = parseIconQuery(location.search);

if (single) {
  // single-icon mode: the page is just the icon
  const el = document.createElement(`visual-${single.type}`);
  el.setAttribute('value', single.value);
  el.setAttribute('size', String(single.size));
  if (single.maxSides) el.setAttribute('max-sides', String(single.maxSides));
  document.body.className = 'single';
  document.body.replaceChildren(el);
} else {
  const input = $('value') as HTMLInputElement;
  const sidesInput = $('max-sides') as HTMLInputElement;
  const scriptUrl = new URL('./visual-icons.js', location.href).href;

  const update = () => {
    const v = input.value;
    const maxSides = String(Math.max(3, Math.floor(Number(sidesInput.value)) || 8));
    for (const id of ICON_TYPES) $(id).setAttribute('value', v);
    $('polygon').setAttribute('max-sides', maxSides);
    const attr = JSON.stringify(v);
    // user input only ever goes through textContent / href, never innerHTML
    $('usage-element').textContent =
      `<script type="module" src="${scriptUrl}"></script>\n\n` +
      `<visual-key value=${attr} size="48"></visual-key>\n` +
      `<visual-schema value=${attr}></visual-schema>\n` +
      `<visual-policy value=${attr}></visual-policy>\n` +
      `<visual-circle value=${attr}></visual-circle>\n` +
      `<visual-square value=${attr}></visual-square>\n` +
      `<visual-polygon value=${attr} max-sides="${maxSides}"></visual-polygon>`;
    $('usage-lib').textContent =
      `import { generateKeySvg, toKeyBytes, generateSchemaSvg, toKindMarkBytes } from 'visual-icons';\n\n` +
      `const keySvg = generateKeySvg(await toKeyBytes(${attr}), { size: 48 });\n` +
      `const schemaSvg = generateSchemaSvg(await toKindMarkBytes('schema', ${attr}));`;
    $('links').replaceChildren(
      ...ICON_TYPES.map((type) => {
        const a = document.createElement('a');
        a.href = `?${new URLSearchParams({ type, value: v, size: '200', ...(type === 'polygon' && { 'max-sides': maxSides }) })}`;
        a.textContent = a.href;
        const li = document.createElement('li');
        li.append(a);
        return li;
      }),
    );
  };

  input.addEventListener('input', update);
  sidesInput.addEventListener('input', update);
  update();
  $('demo').hidden = false;
}
