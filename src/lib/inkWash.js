// Water and loose carbon move on a coarse paper grid. The high-resolution
// impression provides the brush footprint and the paper gaps between bristles.
export const inkStepSeconds = 1 / 48;

// The flat nib makes contact across its width at once. Map each paper cell
// to the first passing stroke, with the rest assigned to the nearest bristle.
function brushContact(strokes, width, height) {
  const segments = [];
  let clock = 0;
  for (const [radius, lift, coordinates] of strokes) {
    clock += lift;
    const points = coordinates.split(' ').map(Number);
    const speed = (740 + Math.random() * 85) * (radius < 8 ? 1.15 : 1);
    for (let k = 2; k < points.length; k += 2) {
      const x = points[k - 2],
        y = points[k - 1],
        dx = points[k] - x,
        dy = points[k + 1] - y;
      const length = Math.hypot(dx, dy);
      segments.push({ x, y, dx, dy, length, radius, start: clock, speed });
      clock += length / speed;
    }
  }
  const arrival = new Float32Array(width * height);
  for (let i = 0; i < arrival.length; i++) {
    const px = (((i % width) + 0.5) * 720) / width,
      py = ((Math.floor(i / width) + 0.5) * 240) / height;
    let first = Infinity,
      nearest = Infinity,
      nearestTime = 0;
    for (const s of segments) {
      const t = Math.max(
        0,
        Math.min(1, ((px - s.x) * s.dx + (py - s.y) * s.dy) / (s.length * s.length))
      );
      const rx = px - s.x - t * s.dx,
        ry = py - s.y - t * s.dy;
      const distance = rx * rx + ry * ry;
      const when = s.start + (t * s.length) / s.speed;
      if (distance < nearest) {
        nearest = distance;
        nearestTime = when;
      }
      if (distance < s.radius * s.radius) {
        const tip = Math.sqrt(s.radius * s.radius - distance) * 0.45;
        first = Math.min(first, when - tip / s.speed);
      }
    }
    arrival[i] = Math.max(0, Number.isFinite(first) ? first : nearestTime);
  }
  return { arrival, duration: clock };
}

export function createInkWash(impression, strokes) {
  const { width, height, data } = impression;
  const n = width * height,
    field = () => new Float32Array(n);
  const footprint = field(),
    grain = field(),
    water = field(),
    mobile = field(),
    bound = field();
  const waterFlux = field(),
    pigmentFlux = field();
  const written = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    footprint[i] = data[i * 4 + 3] / 255;
    grain[i] = Math.random();
  }
  const { arrival, duration } = brushContact(strokes, width, height);
  let time = 0;
  function exchange(a, b, permeability) {
    const wa = water[a],
      wb = water[b];
    if (wa + wb < 0.0002) return;
    // Porous flow down the saturation gradient carries the donor's pigment.
    // A smaller concentration gradient term mixes pigment where both cells are wet.
    const flow = (wa - wb) * permeability;
    const ca = mobile[a] / (wa + 0.012),
      cb = mobile[b] / (wb + 0.012);
    const mass = flow * (flow > 0 ? ca : cb) + 0.016 * Math.min(wa, wb) * (ca - cb);
    waterFlux[a] -= flow;
    waterFlux[b] += flow;
    pigmentFlux[a] -= mass;
    pigmentFlux[b] += mass;
  }
  function step() {
    time += inkStepSeconds;
    for (let i = 0; i < n; i++) {
      if (written[i] || time < arrival[i]) continue;
      written[i] = 1;
      const charge = footprint[i];
      water[i] += charge * (1.65 + grain[i] * 0.6);
      mobile[i] += charge * 0.68;
      bound[i] += charge * 0.32;
    }
    for (let i = 0; i < n; i++) {
      if (i % width < width - 1) exchange(i, i + 1, 0.083 + 0.063 * grain[i]);
      if (i < n - width) exchange(i, i + width, 0.066 + 0.047 * grain[i]);
    }
    for (let i = 0; i < n; i++) {
      const wet = Math.max(0, water[i] + waterFlux[i]);
      const pigment = Math.max(0, mobile[i] + pigmentFlux[i]);
      const remaining = Math.max(0, wet * (0.966 - 0.014 * grain[i]) - 0.001);
      const caught =
        remaining === 0 ? pigment : pigment * (0.046 + 0.13 / (1 + 9 * wet) + 0.035 * grain[i]);
      mobile[i] = pigment - caught;
      bound[i] += caught;
      water[i] = remaining;
      waterFlux[i] = 0;
      pigmentFlux[i] = 0;
    }
  }
  // A mark stays on the sheet as soon as the nib lays it. Only the water
  // and its small excess of mobile carbon continue to move after that.
  function writeMasks(contact, wetTone) {
    for (let i = 0; i < n; i++) {
      const bleed = Math.min(0.4, (bound[i] + mobile[i]) * 1.4);
      contact.data[i * 4 + 3] = written[i] ? 255 : 255 * bleed;
      wetTone.data[i * 4 + 3] = 255 * Math.min(0.22, mobile[i] * 0.24);
    }
  }
  return {
    step,
    writeMasks,
    get dry() {
      return time >= duration + 1.4;
    },
  };
}
