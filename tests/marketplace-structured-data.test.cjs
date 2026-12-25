const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// ebike.pk publishes classifieds, model information and editorial content.
// Keep every schema emitter within these page/content types so a Product
// subtype cannot silently reintroduce Product snippets on another route.
const allowedTypes = new Set([
  'Thing', 'WebSite', 'WebPage', 'CollectionPage', 'ItemList', 'ListItem',
  'BreadcrumbList', 'ImageObject', 'Organization', 'SearchAction',
  'SiteNavigationElement', 'Brand', 'Blog', 'BlogPosting', 'NewsArticle',
  'Person', 'FAQPage', 'Question', 'Answer',
]);
function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : /\.[cm]?[jt]sx?$/.test(file) ? [file] : [];
  });
}

test('all source schema types describe the marketplace without product or merchant markup', () => {
  const violations = [];
  let declarations = 0;
  for (const file of sourceFiles(path.join(__dirname, '../src'))) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    function check(node) {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (ts.isPropertyAssignment(node) && node.name?.text === '@type') {
        declarations++;
        const values = ts.isArrayLiteralExpression(node.initializer) ? node.initializer.elements : [node.initializer];
        for (const value of values) {
          const type = ts.isStringLiteralLike(value) ? value.text.replace(/^https?:\/\/schema\.org\//, '') : null;
          if (!allowedTypes.has(type)) violations.push(`${file}:${line}: unsupported schema type ${type || value.getText(source)}`);
        }
      }
      if (ts.isJsxAttribute(node) && /^(itemtype|typeof)$/i.test(node.name.text) && node.initializer && ts.isStringLiteralLike(node.initializer)) {
        for (const value of node.initializer.text.split(/\s+/)) {
          const match = value.match(/^https?:\/\/schema\.org\/(.+)$/);
          if (match && !allowedTypes.has(match[1])) violations.push(`${file}:${line}: unsupported microdata type ${match[1]}`);
        }
      }
      ts.forEachChild(node, check);
    }
    check(source);
  }
  assert.ok(declarations > 0, 'The scan must include the actual schema emitters');
  assert.deepEqual(violations, []);
});

test('legacy shopping routes stay disabled by permanent redirect', async () => {
  const { default: config } = await import('../next.config.mjs');
  const redirects = await config.redirects();
  assert.ok(redirects.some(rule => rule.source === '/shop/:path*' && rule.destination === '/' && rule.permanent === true));
});
