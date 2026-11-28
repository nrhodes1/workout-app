/** The two ways a FigNode tree reaches the DOM: React builds it once, then frames patch attributes in place. */
import { createElement, type ReactNode } from 'react';
import { flatten, type FigNode } from './nodes';

const camel = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

export function renderNodes(nodes: FigNode[]): ReactNode {
  return nodes.map((node, i) => {
    const props: Record<string, string | number> = { key: i };
    for (const [name, value] of Object.entries(node.attrs)) props[camel(name)] = value;
    return createElement(node.tag, props, node.children ? renderNodes(node.children) : node.text);
  });
}

/** Writes a frame onto an already rendered tree of the same shape. Only changed attributes are touched. */
export function patchNodes(svg: SVGSVGElement, nodes: FigNode[]) {
  // Document order is the same depth-first order as `flatten`.
  const elements = svg.getElementsByTagName('*');
  flatten(nodes).forEach((node, i) => {
    const target = elements[i];
    if (!target) return;
    for (const name in node.attrs) {
      const value = String(node.attrs[name]);
      if (target.getAttribute(name) !== value) target.setAttribute(name, value);
    }
    if (node.text !== undefined && target.textContent !== node.text) target.textContent = node.text;
  });
}
