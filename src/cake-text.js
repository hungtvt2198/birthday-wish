const WIDTH = 720, HEIGHT = 360, MAX_SIZE = 112, LEADING = 1.2;

function splitWord(word, size, measure) {
  if (measure(word, size) <= WIDTH) return [word];
  const characters = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(word), part => part.segment)
    : Array.from(word);
  const chunks = [];
  let chunk = '';
  for (const character of characters) {
    if (chunk && measure(chunk + character, size) > WIDTH) {
      chunks.push(chunk);
      chunk = '';
    }
    chunk += character;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

function wrap(text, size, measure) {
  return text.split(/\r?\n/).flatMap(paragraph => {
    const words = paragraph.trim().split(/\s+/u).flatMap(word => splitWord(word, size, measure));
    const rows = [[]];
    for (const word of words) {
      let row = rows.at(-1);
      if (row.length && measure([...row, word].join(' '), size) > WIDTH) {
        row = [];
        rows.push(row);
      }
      row.push(word);
    }
    // Redistribute trailing words to avoid a wide line followed by one tiny word.
    // Row count stays fixed so the size-fitting search remains monotonic.
    for (let i = rows.length - 2; i >= 0; i--) {
      const left = rows[i], right = rows[i + 1];
      while (left.length > 1) {
        const nextLeft = left.slice(0, -1), nextRight = [left.at(-1), ...right];
        const a = measure(left.join(' '), size), b = measure(right.join(' '), size);
        const nextA = measure(nextLeft.join(' '), size), nextB = measure(nextRight.join(' '), size);
        if (nextB > WIDTH || Math.abs(nextA - nextB) >= Math.abs(a - b)) break;
        right.unshift(left.pop());
      }
    }
    return rows.map(row => row.join(' '));
  });
}

// Measure the real canvas font, wrap at word boundaries, then choose the largest
// size that fits the central area. Explicit newlines and all text are preserved.
export function layoutCakeText(value, measure) {
  const text = String(value ?? '').trim();
  if (!text) return { lines: [], fontSize: MAX_SIZE, lineHeight: MAX_SIZE * LEADING };
  let low = 1, high = MAX_SIZE, best;
  while (low <= high) {
    const fontSize = Math.floor((low + high) / 2);
    const lines = wrap(text, fontSize, measure);
    if (lines.length * fontSize * LEADING <= HEIGHT) {
      best = { lines, fontSize, lineHeight: fontSize * LEADING };
      low = fontSize + 1;
    } else high = fontSize - 1;
  }
  if (best) {
    // A small size tradeoff can remove a whole row (e.g. keep "Happy Birthday," together).
    for (let size = best.fontSize - 1; size >= Math.ceil(best.fontSize * .9); size--) {
      const lines = wrap(text, size, measure);
      if (lines.length < best.lines.length) return { lines, fontSize: size, lineHeight: size * LEADING };
    }
    return best;
  }
  // Extremely many explicit lines can require a fractional size; never cut text.
  const lines = wrap(text, 1, measure);
  const fontSize = HEIGHT / (lines.length * LEADING);
  return { lines, fontSize, lineHeight: fontSize * LEADING };
}
