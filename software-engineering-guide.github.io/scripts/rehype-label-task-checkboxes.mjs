// A task list checkbox ("- [ ] …") has no text of its own, so screen readers
// cannot say what it belongs to. Name each one after its list item.
import { visit } from 'unist-util-visit';

/** The text of a node, leaving out any list nested inside it. */
function textOf(node) {
  if (node.type === 'text') return node.value;
  if (node.tagName === 'ul' || node.tagName === 'ol') return '';
  return (node.children ?? []).map(textOf).join('');
}

export function rehypeLabelTaskCheckboxes() {
  return (tree) => {
    visit(tree, (node) => node.tagName === 'li', (item) => {
      // A tight item holds the checkbox itself; a loose one, in a paragraph.
      const holder = item.children.find((child) => child.tagName === 'p') ?? item;
      const box = holder.children.find(
        (child) => child.tagName === 'input' && child.properties?.type === 'checkbox'
      );
      if (!box) return;
      // Svelte would read braces in an attribute as an expression.
      const label = textOf(holder).replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
      if (label) box.properties.ariaLabel = label;
    });
  };
}
