// Canvas pixels and Three.js UVs are kept together so the drawn dates and
// clickable dates stay aligned when the cake rotates or the page resizes.
export function getCalendarLayout(isoDate) {
  const [year, month, birthday] = isoDate.split('-').map(Number);
  const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const count = new Date(year, month, 0).getDate();
  const cells = Array.from({ length: count }, (_, index) => {
    const day = index + 1, column = (offset + index) % 7, row = Math.floor((offset + index) / 7);
    const x = 212 + column * 100, y = 400 + row * 70;
    return { day, column, row, x, y, uv: { x: x / 1024, y: 1 - y / 1024 } };
  });
  return { year, month, birthday, cells, monthName: new Date(year, month - 1, 1).toLocaleDateString('en', { month: 'long' }) };
}

export function getCalendarDayAtUv(layout, uv) {
  const x = uv.x * 1024, y = (1 - uv.y) * 1024;
  return layout.cells.find(cell => Math.abs(cell.x - x) <= 49 && Math.abs(cell.y - y) <= 34)?.day ?? null;
}
