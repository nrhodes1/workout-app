/**
 * One frame of a figure as plain data: an SVG element tree. The scene builders are pure; React renders
 * the tree once and the ticker rewrites the attributes that changed. For a given figure the tree has
 * the same shape at every pose (the checks enforce it).
 */
export interface FigNode {
  tag: 'g' | 'defs' | 'clipPath' | 'path' | 'line' | 'circle' | 'ellipse' | 'rect' | 'text';
  /** SVG attribute names as written in markup (stroke-width, not strokeWidth). */
  attrs: Record<string, string | number>;
  children?: FigNode[];
  text?: string;
  /** What the node depicts, for the layer-order checks. Not written to the DOM. */
  part?: string;
}

export function el(tag: FigNode['tag'], attrs: FigNode['attrs'] = {}, children?: FigNode[], part?: string): FigNode {
  return { tag, attrs, children, part };
}

/** Depth-first, which is also paint order. */
export function flatten(nodes: FigNode[], out: FigNode[] = []): FigNode[] {
  for (const n of nodes) {
    out.push(n);
    if (n.children) flatten(n.children, out);
  }
  return out;
}
