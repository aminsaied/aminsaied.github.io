const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlaps = (a, b, gap) => a.x < b.x + b.width + gap && a.x + a.width + gap > b.x
  && a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;

function coordinates(preferred, min, max, step) {
  const values = [clamp(preferred, min, max), min, max];
  for (let value = min; value <= max; value += step) values.push(value);
  return [...new Set(values)];
}

export function placeLabels(anchors, {width, height, scale, avoid}) {
  const gap = 3 / scale;
  const padding = 4 / scale;
  const ordered = [...anchors].sort((a, b) => b.text.length - a.text.length || a.y - b.y || a.x - b.x);
  // Prefer clear dots; on crowded boards, readable labels take precedence.
  for (const protectDots of [true, false]) {
    const obstacles = [...(avoid ? [avoid] : []), ...(protectDots ? anchors : [])]
      .map(({x, y}) => ({x: x - 12, y: y - 12, width: 24, height: 24}));
    for (const pixels of [width * scale < 600 ? 12 : 13, 11]) {
      const fontSize = pixels / scale;
      const placed = [];
      for (const anchor of ordered) {
        const labelWidth = anchor.text.length * fontSize * 0.62 + 12 / scale;
        const labelHeight = (pixels + 8) / scale;
        const right = width - padding - labelWidth;
        const bottom = height - padding - labelHeight;
        if (right < padding || bottom < padding) break;
        const preferredY = anchor.side === 'below' ? anchor.y + 14 : anchor.y - 14 - labelHeight;
        const xs = coordinates(anchor.x - labelWidth / 2, padding, right, (labelWidth + gap) / 2);
        const ys = coordinates(preferredY, padding, bottom, (labelHeight + gap) / 2);
        let best = null;
        let bestScore = Infinity;
        for (const y of ys) for (const x of xs) {
          const box = {x, y, width: labelWidth, height: labelHeight};
          if (placed.some((label) => overlaps(box, label, gap))
              || obstacles.some((point) => overlaps(box, point, gap))) continue;
          const score = (x + labelWidth / 2 - anchor.x) ** 2 + (y - preferredY) ** 2;
          if (score < bestScore) {
            bestScore = score;
            best = box;
          }
        }
        if (!best) break;
        placed.push({...best, key: anchor.key, text: anchor.text, fontSize,
          anchorX: anchor.x, anchorY: anchor.y,
          endX: clamp(anchor.x, best.x, best.x + best.width),
          endY: clamp(anchor.y, best.y, best.y + best.height)});
      }
      if (placed.length === anchors.length) return placed;
    }
  }
  return null;
}
