export const ICON_TYPES = ['key', 'schema', 'policy', 'circle', 'square', 'polygon'] as const;
export type IconType = (typeof ICON_TYPES)[number];
export type IconQuery = { type: IconType; value: string; size: number; maxSides?: number };

/** `?type=key|schema|policy|circle|square|polygon&value=…[&size=N][&max-sides=N]` → the single icon to render, or null for the demo page. */
export function parseIconQuery(search: string): IconQuery | null {
  const q = new URLSearchParams(search);
  const type = ICON_TYPES.find((t) => t === q.get('type'));
  const value = q.get('value');
  if (!type || !value) return null;
  const size = Number(q.get('size'));
  const icon = { type, value, size: size > 0 ? size : 48 };
  const maxSides = Number(q.get('max-sides'));
  return type === 'polygon' && maxSides > 0 ? { ...icon, maxSides } : icon;
}
