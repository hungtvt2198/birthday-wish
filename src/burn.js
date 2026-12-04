export function getBurnDuration(seconds = 14, reducedMotion = false) {
  if (reducedMotion) return 0.6;
  return Number.isFinite(seconds) ? Math.max(8, Math.min(40, seconds)) : 14;
}

export function getBurnFrame(elapsed, duration) {
  const progress = Math.max(0, Math.min(1, elapsed / duration));
  // Keep the first ignition visible before the paper starts disappearing.
  const spread = Math.max(0, Math.min(1, (progress - 0.08) / 0.82));
  const fade = Math.max(0, Math.min(1, (progress - 0.87) / 0.13));
  return {
    progress,
    radius: -0.025 + 0.92 * spread,
    strength: Math.min(1, progress / 0.045) * (1 - fade * fade * (3 - 2 * fade)),
    ignition: Math.max(0, 1 - spread * 3),
    finished: progress >= 1,
  };
}
