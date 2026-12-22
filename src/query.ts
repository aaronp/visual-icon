export type IconType = 'key' | 'schema' | 'policy';
export type IconQuery = { type: IconType; value: string; size: number };

const TYPES: readonly IconType[] = ['key', 'schema', 'policy'];

/** `?type=key|schema|policy&value=…[&size=N]` → the single icon to render, or null for the demo page. */
export function parseIconQuery(search: string): IconQuery | null {
  const q = new URLSearchParams(search);
  const type = TYPES.find((t) => t === q.get('type'));
  const value = q.get('value');
  if (!type || !value) return null;
  const size = Number(q.get('size'));
  return { type, value, size: size > 0 ? size : 48 };
}
