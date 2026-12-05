// The 3:1 print is cropped from the same camera position in both canvases.
export const panoramaSpan = (width, height) => Math.max(1.45, (3 * height) / width);

// In the foreground band below y=.86, open water runs from the left edge
// to the toe of the right-hand headland at x=.62 in the original print.
export function breachOrigin(preferred, direction, run, radius, left, visibleWidth) {
  const right = Math.min(left + visibleWidth, 0.615);
  const min = Math.max(left, 0.006) + radius + (direction < 0 ? run : 0);
  const max = right - radius - (direction > 0 ? run : 0);
  return max < min ? null : min + preferred * (max - min);
}
