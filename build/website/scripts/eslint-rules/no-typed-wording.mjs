// Lint rule of R-WORDING-004: a page whose wording has moved to build/website/wording/ holds no typed text in its code.
// It flags a line of text between tags, a text attribute (placeholder, aria-label, title, alt) and a string typed inside a
// braces-expression among the children. A string with no letters, such as ' · ', is a separator and is allowed.
const ATTRIBUTES = new Set(['placeholder', 'aria-label', 'aria-description', 'aria-placeholder', 'title', 'alt', 'label']);
const hasWords = (s) => /[A-Za-z]{2,}/.test(s);
const MESSAGE = 'Text a visitor reads is typed in the code of a page whose wording has moved. Put it in build/website/wording/<page>.md and read it with wording(\'<page>\', \'<entry>\') (R-WORDING-004).';

/** The string literals that an expression can show: the branches of ?:, && and ||, and a template's text. */
function shown(node) {
  if (!node) return [];
  if (node.type === 'Literal' && typeof node.value === 'string') return [node];
  if (node.type === 'TemplateLiteral') return node.quasis.some((q) => hasWords(q.value.cooked ?? '')) ? [node] : [];
  if (node.type === 'ConditionalExpression') return [...shown(node.consequent), ...shown(node.alternate)];
  if (node.type === 'LogicalExpression') return [...shown(node.left), ...shown(node.right)];
  return [];
}
const textOf = (n) => (n.type === 'Literal' ? n.value : n.quasis.map((q) => q.value.cooked ?? '').join(' '));

const rule = {
  meta: { type: 'problem', schema: [], messages: { typed: MESSAGE } },
  create(context) {
    return {
      JSXText(node) { if (hasWords(node.value)) context.report({ node, messageId: 'typed' }); },
      JSXAttribute(node) {
        if (node.name.type !== 'JSXIdentifier' || !ATTRIBUTES.has(node.name.name) || !node.value) return;
        const v = node.value;
        const found = v.type === 'Literal' ? (typeof v.value === 'string' ? [v] : []) : v.type === 'JSXExpressionContainer' ? shown(v.expression) : [];
        for (const f of found) if (hasWords(textOf(f))) context.report({ node: f, messageId: 'typed' });
      },
      JSXExpressionContainer(node) {
        if (node.parent.type === 'JSXAttribute') return;
        for (const f of shown(node.expression)) if (hasWords(textOf(f))) context.report({ node: f, messageId: 'typed' });
      },
    };
  },
};

const plugin = { rules: { 'no-typed-wording': rule } };
export default plugin;
