const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const rules = require('../lib/import-rules.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function idsIn(source) {
  return [...source.matchAll(/\bid=(["'])([^"']+)\1/g)].map((match) => match[2]);
}

test('index.html is a document, not an escaped source dump', () => {
  assert.match(html, /^<!DOCTYPE html>/);
  assert.doesNotMatch(html, /Cocoa HTML Writer/);
  assert.match(html, /<select id="object-type">/);
  assert.match(html, new RegExp('free up to ' + rules.FREE_ROW_LIMIT + ' rows'));
  assert.match(html, new RegExp('files &gt;' + rules.FREE_ROW_LIMIT + ' rows'));
});

test('every element app.js looks up exists in index.html', () => {
  const wanted = [...app.matchAll(/getElementById\(\s*(['"])([^'"]+)\1\s*\)/g)].map((match) => match[2]);
  assert.ok(wanted.length >= 6);
  const present = new Set(idsIn(html));
  for (const id of wanted) {
    assert.ok(present.has(id), 'missing id ' + id);
  }
});

test('the page only loads libraries the app calls', () => {
  assert.match(html, /papaparse\.min\.js/);
  assert.match(html, /xlsx\.full\.min\.js/);
  assert.match(app, /\bPapa\b/);
  assert.match(app, /\bXLSX\b/);
  assert.doesNotMatch(html, /mailcheck/i);
  assert.doesNotMatch(html, /libphonenumber/i);
  assert.doesNotMatch(app, /Mailcheck|libphonenumber/);
});

test('local stylesheet and scripts exist and rules load before app.js', () => {
  const refs = [...html.matchAll(/\b(?:src|href)=(["'])([^"']+)\1/g)].map((match) => match[2]);
  const local = refs.filter((ref) => !/^[a-z]+:/i.test(ref) && !ref.startsWith('//'));
  assert.deepEqual(local, ['style.css', 'lib/import-rules.js', 'app.js']);
  for (const ref of local) {
    assert.equal(fs.existsSync(path.join(root, ref)), true, ref);
  }
  assert.ok(html.indexOf('lib/import-rules.js') < html.indexOf('src="app.js"'));
});
