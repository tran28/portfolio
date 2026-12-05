// Water and loose carbon move on a coarse paper grid. The high-resolution
// impression provides the brush footprint and the paper gaps between bristles.
export const inkStepSeconds = 1 / 60;

// Let a few lifts throw ink along the outgoing stroke. Plan the marks once
// so their edges and positions stay fixed as the rest of the title is drawn.
function inkSplats(lifts) {
  const drops = [];
  const groups = Math.min(lifts.length, 2 + Math.floor(Math.random() * 2));
  for (let i = 0; i < groups; i++) {
    const from = Math.floor((i * lifts.length) / groups);
    const to = Math.floor(((i + 1) * lifts.length) / groups);
    const index = from + Math.floor(Math.random() * (to - from));
    const { x, y, angle, at } = lifts[index];
    const flick = angle + (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.8);
    const reach = 6 + Math.random() * 6;
    const count = 1 + Math.floor(Math.random() * 2.6);
    for (let j = 0; j < count; j++) {
      const distance = reach + j * (3 + Math.random() * 4);
      const direction = flick + (Math.random() - 0.5) * 0.7;
      const radius = j === 0 ? 1.45 + Math.random() ** 2 * 1.9 : 0.55 + Math.random() * 0.8;
      drops.push({
        at: at + 0.012 * j,
        distance,
        x: x + distance * Math.cos(direction),
        y: y + distance * Math.sin(direction),
        angle: (direction * 180) / Math.PI,
        width: radius * (1 + Math.random() * 0.55),
        height: radius * (0.74 + Math.random() * 0.3),
        opacity: 0.35 + Math.random() * 0.28,
      });
    }
  }
  return drops.sort((a, b) => a.at - b.at);
}

// The hand brakes into corners and accelerates out along the next stroke.
// Work in the coordinates of the proof, independent of the display size.
function brushContact(strokes, width, height, footprint) {
  const segments = [];
  const lifts = [];
  const acceleration = 10000;
  const writingTempo = 0.35;
  // Sample across the nib to distinguish a loaded stroke from a fine return.
  function inkWidth(segment) {
    const nx = -segment.dy / segment.length;
    const ny = segment.dx / segment.length;
    const cx = segment.x + segment.dx / 2;
    const cy = segment.y + segment.dy / 2;
    let coverage = 0;
    for (let offset = -10; offset <= 10; offset += 2) {
      const x = Math.floor(((cx + nx * offset) * width) / 720);
      const y = Math.floor(((cy + ny * offset) * height) / 240);
      if (x >= 0 && x < width && y >= 0 && y < height) {
        coverage += 2 * footprint[y * width + x];
      }
    }
    return coverage;
  }
  let clock = 0;
  for (const [radius, lift, coordinates] of strokes) {
    const last = segments[segments.length - 1];
    if (lift > 0 && last) {
      const x = last.x + last.dx;
      if (x > 30 && x < 690) {
        lifts.push({ x, y: last.y + last.dy, angle: Math.atan2(last.dy, last.dx), at: clock });
      }
    }
    clock += lift;
    const xy = coordinates.split(' ').map(Number);
    const path = [];
    for (let k = 2; k < xy.length; k += 2) {
      const dx = xy[k] - xy[k - 2],
        dy = xy[k + 1] - xy[k - 1];
      const length = Math.hypot(dx, dy);
      if (!length) continue;
      const count = Math.ceil(length / 9);
      for (let j = 0; j < count; j++) {
        path.push({
          x: xy[k - 2] + (dx * j) / count,
          y: xy[k - 1] + (dy * j) / count,
          dx: dx / count,
          dy: dy / count,
          length: length / count,
          radius,
        });
      }
    }
    const widths = path.map(inkWidth);
    const speeds = [150];
    for (let k = 1; k < path.length; k++) {
      const a = path[k - 1],
        b = path[k];
      const alignment = (a.dx * b.dx + a.dy * b.dy) / (a.length * b.length);
      const turn = Math.sqrt(Math.max(0, (1 - alignment) / 2));
      const curvature = (4 * turn) / (a.length + b.length);
      // Blend the widths on either side of the join so the hand eases into a
      // shade and starts releasing pressure as the next part tapers.
      const widthAtJoin = (widths[k - 1] + widths[k]) / 2;
      const load = Math.min(1, Math.max(0, (widthAtJoin - 3) / 10));
      const pressure = load * load * (3 - 2 * load);
      const cruise = 1 / ((1 - pressure) / 1320 + pressure / 285);
      // Softened cube-root speed/curvature relation, finite on straight joins.
      speeds.push(cruise / Math.cbrt(1 + 160 * curvature));
    }
    speeds.push(125);
    for (let k = 0; k < path.length; k++) {
      speeds[k + 1] = Math.min(
        speeds[k + 1],
        Math.sqrt(speeds[k] ** 2 + 2 * acceleration * path[k].length)
      );
    }
    for (let k = path.length - 1; k >= 0; k--) {
      speeds[k] = Math.min(
        speeds[k],
        Math.sqrt(speeds[k + 1] ** 2 + 2 * acceleration * path[k].length)
      );
    }
    for (let k = 0; k < path.length; k++) {
      const segment = path[k];
      const speed = (speeds[k] + speeds[k + 1]) / (2 * writingTempo);
      segments.push({ ...segment, speed, start: clock });
      clock += segment.length / speed;
    }
  }
  const arrival = new Float32Array(width * height);
  for (let i = 0; i < arrival.length; i++) {
    if (!footprint[i]) continue;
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
  return { arrival, duration: clock, splats: inkSplats(lifts) };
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
  const { arrival, duration, splats } = brushContact(strokes, width, height, footprint);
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
  function step(elapsed) {
    time = elapsed;
    for (let i = 0; i < n; i++) {
      if (!footprint[i] || written[i] || time < arrival[i]) continue;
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
    splats,
    step,
    writeMasks,
    get dry() {
      return time >= duration + 0.55;
    },
  };
}
