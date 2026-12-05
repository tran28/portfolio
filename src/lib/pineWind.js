// Crown centres in the panorama, from left to right. The smaller pines are stiffer.
const pines = [
  { x: 0.054, frequency: 1.7 },
  { x: 0.102, frequency: 2.4 },
  { x: 0.8, frequency: 2.1 },
  { x: 0.9, frequency: 1.55 },
];

function wind(t) {
  const cycle = Math.floor((t + 5) / 12);
  const age = t + 5 - cycle * 12;
  const duration = 8 + 0.75 * Math.sin(cycle * 2.4);
  // Let the springs coast back to rest between gusts.
  if (age >= duration) return 0;
  const ramp = Math.min(1, age / 1.7, (duration - age) / 2.1);
  const strength = 0.82 * ramp * ramp * (3 - 2 * ramp);
  return (
    strength *
    (0.02 * Math.sin(0.68 * t) +
      0.011 * Math.sin(0.39 * t + 1.7) +
      0.006 * Math.sin(1.37 * t - 0.9))
  );
}

// A damped angular spring driven toward the bend imposed by the breeze.
function bend(angles, velocities, i, target, frequency, damping, dt) {
  const acceleration =
    frequency ** 2 * (target - angles[i]) - 2 * damping * frequency * velocities[i];
  velocities[i] += acceleration * dt;
  angles[i] += velocities[i] * dt;
}

export function createPineWind() {
  const trunk = new Float32Array(4),
    trunkVelocity = new Float32Array(4);
  const windward = new Float32Array(4),
    windwardVelocity = new Float32Array(4);
  const leeward = new Float32Array(4),
    leewardVelocity = new Float32Array(4);
  let elapsed = 0;
  return {
    trunk,
    windward,
    leeward,
    step(seconds) {
      // Resume from the last pose after a background tab or a dropped frame.
      const dt = Math.min(seconds, 0.05);
      elapsed += dt;
      pines.forEach(({ x, frequency }, i) => {
        const t = elapsed - 32 * x;
        bend(trunk, trunkVelocity, i, wind(t), frequency, 0.85, dt);
        // The exposed bough catches the gust first. The sheltered bough follows
        // the moving trunk and takes longer to settle.
        bend(windward, windwardVelocity, i, trunk[i] + 0.42 * wind(t + 0.45), 3.8, 0.67, dt);
        bend(leeward, leewardVelocity, i, trunk[i] + 0.32 * wind(t - 0.6), 2.6, 0.78, dt);
      });
    },
  };
}
