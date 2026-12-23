# visual-icons

Deterministic [SVG icons (see here)](https://aaronp.github.io/visual-icon/) for [keys](https://aaronp.github.io/visual-icon/?type=key&value=hello&size=200), [schemas](https://aaronp.github.io/visual-icon/?type=schema&value=hello&size=200) and [policies](https://aaronp.github.io/visual-icon/?type=policy&value=hello&size=200), plus plain [circles](https://aaronp.github.io/visual-icon/?type=circle&value=hello&size=200), [squares](https://aaronp.github.io/visual-icon/?type=square&value=hello&size=200) and [polygons](https://aaronp.github.io/visual-icon/?type=polygon&value=hello&size=200&max-sides=8). The same value always gives the same icon. No runtime dependencies.


## Use it

**Web components**: load the bundle from the Pages site, then:

```html
<script type="module" src="https://aaronp.github.io/visual-icon/visual-icons.js"></script>

<visual-key value="alice" size="48"></visual-key>
<visual-schema value="my-schema-id"></visual-schema>
<visual-policy value="my-policy-id"></visual-policy>
<visual-circle value="anything"></visual-circle>
<visual-square value="anything"></visual-square>
<visual-polygon value="anything" max-sides="8"></visual-polygon>
```

Attributes: `value`, `size` (default 48); `<visual-key>` also takes `rotation`, and `<visual-polygon>` takes `max-sides` (default 8): the value picks a side count from 3 up to that.

**Library**: (works anywhere, no DOM needed; in a bundled app, `import 'visual-icons/elements'` registers the components)

```ts
import { generateKeySvg, toKeyBytes, generateSchemaSvg, generatePolicySvg, generateCircleSvg, generateSquareSvg, generatePolygonSvg, toKindMarkBytes } from 'visual-icons';

const svg = generateKeySvg(await toKeyBytes('alice'), { size: 48 });
const schema = generateSchemaSvg(await toKindMarkBytes('schema', 'my-schema-id'));
const circle = generateCircleSvg(await toKindMarkBytes('circle', 'anything'));
const polygon = generatePolygonSvg(await toKindMarkBytes('polygon', 'anything'), { maxSides: 8 });
```

**Single icon URL**: `https://aaronp.github.io/visual-icon/?type=key|schema|policy|circle|square|polygon&value=…[&size=N][&max-sides=N]` shows only that icon.
It is rendered in the browser with JavaScript (GitHub Pages is static), so it can't be used as `<img src>`.

## Develop

```sh
make dev     # bun ./index.html
make test    # bun test
make build   # dist/: demo site + visual-icons.js
```

Pushes to `master` deploy `dist/` to GitHub Pages (`.github/workflows/pages.yml`).

The key, schema and policy generators are copied from kerits-ui (`packages/kerits-ui/src/components/ui/visual-{key,mark}-svg.ts`) and must stay byte-identical in output.
