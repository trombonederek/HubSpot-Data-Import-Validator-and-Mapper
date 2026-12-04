const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const rules = require('../lib/import-rules.js');

const root = path.join(__dirname, '..');

test('free tier allows 500 rows and blocks 501', () => {
  assert.equal(rules.FREE_ROW_LIMIT, 500);
  assert.equal(rules.exceedsFreeTier(0), false);
  assert.equal(rules.exceedsFreeTier(500), false);
  assert.equal(rules.exceedsFreeTier(501), true);
});

test('file kind matches the extensions the page accepts', () => {
  assert.equal(rules.fileKind('contacts.csv'), 'csv');
  assert.equal(rules.fileKind('contacts.xlsx'), 'xlsx');
  assert.equal(rules.fileKind('contacts.CSV'), 'unsupported');
  assert.equal(rules.fileKind('contacts.xls'), 'unsupported');
  assert.equal(rules.fileKind(''), 'unsupported');
  assert.equal(rules.fileKind(undefined), 'missing');
});

test('blank parsed rows do not count toward the file', () => {
  const csvRows = [{ email: 'a@example.com', firstname: 'Ada' }, { email: '', firstname: '' }, {}];
  assert.equal(rules.presentRows(csvRows).length, 1);
  const sheetRows = rules.sheetBody([['email'], ['a@example.com'], ['']]);
  assert.deepEqual(sheetRows, [['a@example.com'], ['']]);
  assert.equal(rules.presentRows(sheetRows).length, 1);
  assert.equal(rules.presentRows(null).length, 0);
  const atLimit = Array.from({ length: 500 }, () => ({ email: 'a@example.com' }));
  atLimit.push({});
  assert.equal(rules.exceedsFreeTier(rules.presentRows(atLimit).length), false);
  atLimit.push({ email: 'b@example.com' });
  assert.equal(rules.exceedsFreeTier(rules.presentRows(atLimit).length), true);
});

test('object type is required before a file is read', () => {
  assert.equal(rules.hasObjectType(''), false);
  assert.equal(rules.hasObjectType('contacts'), true);
  assert.equal(rules.hasObjectType('companies'), true);
  assert.equal(rules.hasObjectType('deals'), true);
  assert.equal(rules.hasObjectType(null), false);
});

test('the row cap is defined once and the page calls it', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const lib = fs.readFileSync(path.join(root, 'lib/import-rules.js'), 'utf8');
  const combined = app + '\n' + lib;
  const definitions = combined.match(/FREE_ROW_LIMIT\s*=\s*\d+/g) || [];
  assert.deepEqual(definitions, ['FREE_ROW_LIMIT = 500']);
  assert.match(app, /ImportRules\.exceedsFreeTier\(/);
  assert.match(app, /ImportRules\.fileKind\(/);
  assert.match(app, /ImportRules\.hasObjectType\(/);
  assert.match(app, /ImportRules\.presentRows\(/);
  assert.match(app, /ImportRules\.sheetBody\(/);
  assert.doesNotMatch(app, /const rowCount = data\.length/);
  assert.doesNotMatch(app, /rowCount\s*>\s*500/);
  assert.doesNotMatch(app, /\.endsWith\(\s*['"]\.csv['"]\s*\)/);
});
