export function getBurnDuration(seconds = 10) {
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 10;
}

export function normalizeBurnOrigin(point) {
  return {
    x: Number.isFinite(point?.x) ? Math.max(0, Math.min(1, point.x)) : 0.5,
    y: Number.isFinite(point?.y) ? Math.max(0, Math.min(1, point.y)) : 0.5,
  };
}

export function getBurnFrame(elapsed, duration, origin = { x: 0.5, y: 0.5 }) {
  const progress = Math.max(0, Math.min(1, elapsed / duration));
  // Spread from the first frame; the brief flare uses real seconds, not duration.
  const spread = Math.min(1, progress / 0.9);
  const fade = Math.max(0, Math.min(1, (progress - 0.87) / 0.13));
  return {
    progress,
    radius: -0.005 + (0.545 + Math.hypot(origin.x - 0.5, origin.y - 0.5)) * spread,
    strength: Math.min(1, elapsed / 0.035) * (1 - fade * fade * (3 - 2 * fade)),
    ignition: Math.max(0, 1 - elapsed / Math.min(0.28, duration * 0.3)),
    finished: progress >= 1,
  };
}
