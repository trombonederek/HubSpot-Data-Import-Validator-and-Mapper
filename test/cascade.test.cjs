const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function stylesheetDisplay(css, element) {
  const rules = ruleList(css);
  let winner = null;
  rules.forEach((rule, index) => {
    for (const selector of rule.selector.split(',')) {
      const trimmed = selector.trim();
      if (!matches(trimmed, element)) continue;
      const display = declaration(rule.body, 'display');
      if (display == null) continue;
      const spec = specificity(trimmed);
      if (
        winner == null ||
        spec[0] > winner.spec[0] ||
        (spec[0] === winner.spec[0] && spec[1] > winner.spec[1]) ||
        (spec[0] === winner.spec[0] && spec[1] === winner.spec[1] && spec[2] > winner.spec[2]) ||
        (spec[0] === winner.spec[0] && spec[1] === winner.spec[1] && spec[2] === winner.spec[2] && index >= winner.index)
      ) {
        winner = { display, spec, index };
      }
    }
  });
  return winner ? winner.display : null;
}

function ruleList(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let i = 0;
  while (i < src.length) {
    while (i < src.length && /\s/.test(src[i])) i += 1;
    if (i >= src.length) break;
    if (src.startsWith('@', i)) {
      i = skipBlock(src, src.indexOf('{', i));
      continue;
    }
    const open = src.indexOf('{', i);
    if (open === -1) break;
    const selector = src.slice(i, open).trim();
    const end = skipBlock(src, open);
    rules.push({ selector, body: src.slice(open + 1, end - 1) });
    i = end;
  }
  return rules;
}

function skipBlock(src, open) {
  let depth = 0;
  for (let j = open; j < src.length; j += 1) {
    if (src[j] === '{') depth += 1;
    else if (src[j] === '}') {
      depth -= 1;
      if (depth === 0) return j + 1;
    }
  }
  return src.length;
}

function declaration(body, prop) {
  const match = body.match(new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*([^;]+)', 'i'));
  return match ? match[1].trim() : null;
}

function matches(selector, element) {
  if (/[ >+~]/.test(selector)) return false;
  if (selector.includes(':')) return false;
  const tokens = selector.match(/#[\w-]+|\.[\w-]+|[\w-]+/g) || [];
  if (tokens.length === 0) return false;
  return tokens.every((token) => {
    if (token.startsWith('#')) return token.slice(1) === element.id;
    if (token.startsWith('.')) return element.classes.includes(token.slice(1));
    return token === element.tag;
  });
}

function specificity(selector) {
  const ids = selector.match(/#[\w-]+/g) || [];
  const classes = selector.match(/\.[\w-]+/g) || [];
  const types = selector.match(/(^|[^\w#-])[a-zA-Z][\w-]*/g) || [];
  return [ids.length, classes.length, types.length];
}

const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('a hidden stats panel stays hidden and a visible one uses the grid', () => {
  assert.equal(
    stylesheetDisplay(css, { tag: 'div', id: 'stats', classes: ['hidden'] }),
    'none'
  );
  assert.equal(
    stylesheetDisplay(css, { tag: 'div', id: 'stats', classes: [] }),
    'grid'
  );
});

test('hidden controls with no id display rule stay hidden', () => {
  assert.equal(
    stylesheetDisplay(css, { tag: 'button', id: 'download-btn', classes: ['cta', 'hidden'] }),
    'none'
  );
  assert.equal(
    stylesheetDisplay(css, { tag: 'div', id: 'premium-prompt', classes: ['hidden'] }),
    'none'
  );
});
