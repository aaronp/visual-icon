import { generateKeySvg, toKeyBytes } from './key-svg';
import { generatePolicySvg, generateSchemaSvg, toKindMarkBytes } from './mark-svg';

/** Renders `svg(value, size, rotation)` into itself whenever an attribute changes. */
abstract class VisualIcon extends HTMLElement {
  static observedAttributes = ['value', 'size', 'rotation'];
  #renders = 0;

  abstract svg(value: string, size: number, rotation: number): Promise<string>;

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  async render() {
    const id = ++this.#renders;
    const value = this.getAttribute('value') ?? '';
    const size = Number(this.getAttribute('size'));
    const html = value ? await this.svg(value, size > 0 ? size : 48, Number(this.getAttribute('rotation')) || 0) : '';
    // a newer render started while we were hashing: drop this stale result
    if (id === this.#renders) this.innerHTML = html;
  }
}

class VisualKey extends VisualIcon {
  async svg(value: string, size: number, rotation: number) {
    return generateKeySvg(await toKeyBytes(value), { size, rotation });
  }
}

class VisualSchema extends VisualIcon {
  async svg(value: string, size: number) {
    return generateSchemaSvg(await toKindMarkBytes('schema', value), { size });
  }
}

class VisualPolicy extends VisualIcon {
  async svg(value: string, size: number) {
    return generatePolicySvg(await toKindMarkBytes('policy', value), { size });
  }
}

for (const [name, ctor] of [
  ['visual-key', VisualKey],
  ['visual-schema', VisualSchema],
  ['visual-policy', VisualPolicy],
] as const) {
  if (!customElements.get(name)) customElements.define(name, ctor);
}
