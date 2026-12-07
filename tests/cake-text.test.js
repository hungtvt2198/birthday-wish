import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutCakeText } from '../src/cake-text.js';

const measure = (text, size) => Array.from(text).length * size * .5;

test('a birthday greeting wraps into readable lines instead of shrinking one long line', () => {
  const text = 'Happy Birthday, Phương Anh!';
  const layout = layoutCakeText(text, measure);
  assert.equal(layout.lines.length, 2);
  assert.ok(layout.fontSize >= 90);
  assert.equal(layout.lines.join(' '), text);
  assert.ok(layout.lines.every(line => measure(line, layout.fontSize) <= 720));
  assert.ok(layout.lines.length * layout.lineHeight <= 360);
});

test('automatic lines are balanced rather than leaving one short final word', () => {
  const text = 'Chúc mừng sinh nhật Phương Anh thật nhiều niềm vui';
  const layout = layoutCakeText(text, measure);
  assert.equal(layout.lines.join(' '), text);
  assert.ok(layout.lines.every(line => line.split(' ').length >= 2));
  assert.ok(layout.lines.every(line => measure(line, layout.fontSize) <= 720));
});

test('explicit newlines are respected and text after the third line is retained', () => {
  const layout = layoutCakeText('Chúc mừng\nsinh nhật\nPhương Anh\nthật nhiều niềm vui', measure);
  assert.equal(layout.lines.length, 4);
  assert.equal(layout.lines[3], 'thật nhiều niềm vui');
  assert.ok(layout.lines.length * layout.lineHeight <= 360);
});

test('long unbroken words wrap without splitting a Vietnamese grapheme', () => {
  const word = 'a\u0301'.repeat(80);
  const layout = layoutCakeText(word, (text, size) => [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(text)].length * size * .5);
  assert.equal(layout.lines.join(''), word);
  assert.ok(layout.lines.every(line => !line.startsWith('\u0301')));
  assert.ok(layout.lines.length * layout.lineHeight <= 360);
});

test('short messages keep the large size while an empty message stays empty', () => {
  assert.equal(layoutCakeText('I love you', measure).fontSize, 112);
  assert.deepEqual(layoutCakeText('  ', measure).lines, []);
});
