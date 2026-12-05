import { useEffect, useRef } from 'react';
import { breachOrigin, panoramaSpan } from '../lib/shoreGeometry';

// A small set of ink impressions lets the tail flex over the arc of the leap.
function impression(bend) {
  const stamp = document.createElement('canvas');
  stamp.width = 360;
  stamp.height = 166;
  const c = stamp.getContext('2d');
  c.scale(2, 2);
  c.translate(89, 40);
  // Drooped tail stock, paired flukes in three-quarter view, rounded melon and
  // a distinct rostrum. Separate flippers let the pale ventral edge read.
  const body = new Path2D(
    'M80 -7 Q86 -6 79 -3 L65 1 C61 7 52 11 40 13 C14 20 -12 12 -32 9 Q-49 8 -65 ' +
      (16 + bend) +
      ' Q-73 ' +
      (17 + bend) +
      ' -76 ' +
      (15 + bend) +
      ' Q-66 ' +
      (8 + bend) +
      ' -65 ' +
      (6 + bend) +
      ' Q-78 ' +
      (3 + bend) +
      ' -86 ' +
      (-5 + bend) +
      ' Q-74 ' +
      (-3 + bend) +
      ' -62 ' +
      bend +
      ' Q-52 ' +
      (2 + bend) +
      ' -43 -2 C-28 -11 -19 -15 -11 -16 Q-11 -26 -20 -34 Q-4 -33 5 -17 C19 -18 33 -17 45 -15 Q57 -15 62 -10 Q65 -7 65 -6 Z'
  );
  // The near fluke turns toward the viewer; the far lobe is foreshortened.
  c.fillStyle = '#779397';
  c.fill(
    new Path2D(
      'M-57 ' +
        (6 + bend) +
        ' Q-73 ' +
        (6 + bend) +
        ' -85 ' +
        (-8 + bend) +
        ' Q-79 ' +
        (4 + bend) +
        ' -71 ' +
        (9 + bend) +
        ' Q-76 ' +
        (16 + bend) +
        ' -79 ' +
        (27 + bend) +
        ' Q-65 ' +
        (21 + bend) +
        ' -57 ' +
        (11 + bend) +
        'Z'
    )
  );
  c.fillStyle = '#66858a';
  c.fill(body);
  c.save();
  c.clip(body);
  const ink = c.createLinearGradient(0, -28, 2, 19);
  ink.addColorStop(0, '#415e67');
  ink.addColorStop(0.36, '#79949a');
  ink.addColorStop(0.64, '#8caaab');
  ink.addColorStop(1, '#d2d4bc');
  c.fillStyle = ink;
  c.fillRect(-90, -39, 180, 85);
  c.fillStyle = '#d2d1b8';
  c.fill(new Path2D('M84 -4 C61 -2 53 8 30 7 C2 6 -18 1 -34 5 Q-51 11 -70 14 L-90 26 88 28Z'));
  c.fillStyle = '#54747b';
  c.fill(new Path2D('M-71 5 Q-41 7 -23 -7 Q-4 -14 24 -11 Q42 -9 50 -11 Q33 -23 -11 -21 L-62 -3Z'));
  let seed = 731;
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let n = 0; n < 1950; n++) {
    c.fillStyle = rand() > 0.5 ? 'rgba(228,221,191,.38)' : 'rgba(27,56,62,.36)';
    c.fillRect(rand() * 176 - 88, rand() * 66 - 37, 0.8 + rand() * 1.25, 0.8 + rand() * 0.6);
  }
  c.restore();
  const fin = new Path2D('M27 4 C21 10 15 22 2 31 Q0 31 1 28 Q7 13 14 6 Q20 2 27 4Z');
  c.fillStyle = '#45646d';
  c.fill(fin);
  c.strokeStyle = '#a9b8b1';
  c.lineWidth = 0.85;
  c.stroke(fin);
  c.fillStyle = '#243f43';
  c.beginPath();
  c.arc(53, -4.5, 1.55, 0, 2 * Math.PI);
  c.fill();
  c.strokeStyle = '#40595c';
  c.lineWidth = 0.9;
  c.stroke(new Path2D('M83 -5 Q75 -4 66 -3 Q62 -2 60 -4'));
  return stamp;
}

const range = (lo, hi) => lo + Math.random() * (hi - lo);
function passage(first = false) {
  const direction = first ? 1 : Math.random() < 0.5 ? 1 : -1;
  const count = first ? 2 : Math.random() < 0.36 ? 1 : Math.random() < 0.72 ? 2 : 3;
  const origin = first ? 0.56 : range(0.28, 0.72);
  const roll = !first && Math.random() < 0.32;
  return Array.from({ length: count }, (_, i) => ({
    direction,
    delay: i * (first ? 0.48 : range(0.38, 1.08)),
    origin: origin - direction * i * range(0.042, 0.085),
    size: i === 0 ? range(0.9, 1.07) : range(0.58, 0.88),
    landing: range(0.77, 0.88),
    duration: range(1.45, 2.1),
    height: roll ? range(0.32, 0.52) : range(0.83, 1.22),
    run: range(0.85, 1.14),
  }));
}
function flight() {
  return {
    direction: Math.random() > 0.5 ? 1 : -1,
    count: Math.random() < 0.55 ? 1 : 2,
    level: range(0.19, 0.42),
    duration: range(14, 21),
    heron: Math.random() < 0.42,
  };
}
function drawBird(c, x, y, scale, direction, phase, heron) {
  c.save();
  c.translate(x, y);
  c.scale(scale * direction, scale);
  const tip = Math.sin(phase) * 9,
    elbow = tip * 0.66 - 1.3;
  c.fillStyle = '#8caaa3';
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-4, elbow - 1, -15, tip - 2);
  c.quadraticCurveTo(-8, tip * 0.5 + 2, -1, 2);
  c.closePath();
  c.fill();
  c.fillStyle = '#c3cab2';
  c.beginPath();
  c.moveTo(1, 1);
  c.quadraticCurveTo(0, elbow - 2, -8, tip - 4);
  c.quadraticCurveTo(-2, elbow + 2, 3, 2);
  c.closePath();
  c.fill();
  c.fillStyle = '#a7b9ad';
  c.fill(
    new Path2D(
      heron
        ? 'M-13 3L-5 1Q0 -2 4 0Q4 -3 7 -3L13 -2 8 -1Q6 -1 6 1Q2 4 -4 3L-13 4Z'
        : 'M-8 3L-4 0Q1 -1 4 0Q6 -3 8 -1L11 0 7 1Q2 4 -3 2Z'
    )
  );
  c.restore();
}
export function BreachingPod({ position, paused }) {
  const ref = useRef(null),
    held = useRef(paused);
  held.current = paused;
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext('2d');
    if (!ctx) return;
    const frames = new Array(5);
    let w = 1,
      h = 1,
      sceneHeight = 1,
      worldWidth = 1,
      lastCamera = -1,
      frame = 0,
      clock = 0,
      previous = 0,
      lastDraw = -99,
      visible = true,
      wasPaused = false,
      dirty = true;
    let pod = passage(true),
      podStart = 0.65;
    let birds = flight(),
      birdStart = range(4, 7);
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      sceneHeight = canvas.parentElement.clientHeight;
      worldWidth = w * panoramaSpan(w, sceneHeight);
      pod = passage(clock === 0);
      podStart = clock + 0.65;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    }
    function rings(x, y, age, length) {
      if (age < 0 || age > 1.65) return;
      const k = age / 1.65;
      ctx.strokeStyle = 'rgba(103,102,91,' + 0.63 * (1 - k) ** 1.7 + ')';
      ctx.lineWidth = 0.85;
      for (let n = 0; n < 2; n++) {
        const radius = length * (0.09 + k * (0.62 + n * 0.34));
        ctx.beginPath();
        ctx.ellipse(x, y + n * 1.3, radius, 1 + radius * 0.105, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    function landingSpray(x, water, age, length, direction) {
      if (age < 0 || age > 0.34) return;
      ctx.save();
      ctx.fillStyle = '#716d60';
      for (let i = 0; i < 3; i++) {
        const t = (age - 0.018 * i) / (0.28 - 0.022 * i);
        if (t < 0 || t > 1) continue;
        const dx = direction * (i - 0.7) * length * 0.15 * t;
        const rise = length * (0.1 + 0.035 * i) * 4 * t * (1 - t);
        ctx.globalAlpha = 0.52 * (1 - t);
        ctx.beginPath();
        ctx.ellipse(
          x + dx,
          water - rise,
          0.85 + 0.15 * i,
          1.5 - t * 0.55,
          dx * 0.03,
          0,
          2 * Math.PI
        );
        ctx.fill();
      }
      ctx.restore();
    }
    function leap(time, animal) {
      const { delay, direction, size, duration } = animal;
      const length = Math.max(65, Math.min(119, w * 0.092)) * size;
      const t = (time - delay) / duration;
      const run = Math.max(108, Math.min(w * 0.19, 240)) * animal.run * size;
      const arc = Math.min(h * 0.32, length * animal.height);
      const water = Math.max(h * animal.landing, h - sceneHeight * 0.14 + length * 0.14 + 3);
      const viewLeft = position.current * (1 - w / worldWidth);
      if (animal.worldX === undefined) {
        // Reserve both splash rings and the entire leap when the pod appears.
        // The launch point then stays attached to the lake during a pan.
        animal.worldX = breachOrigin(
          animal.origin,
          direction,
          run / worldWidth,
          (length * 1.17 + 3) / worldWidth,
          viewLeft,
          w / worldWidth
        );
      }
      if (animal.worldX === null) return;
      const origin = (animal.worldX - viewLeft) * worldWidth;
      rings(origin + direction * run * 0.1, water, time - delay - 0.12, length * 0.84);
      const landingX = origin + direction * run * 0.92;
      const landingAge = time - delay - duration * 0.92;
      rings(landingX, water, landingAge, length);
      landingSpray(landingX, water, landingAge, length, direction);
      if (t < 0 || t > 1) return;
      const x = origin + direction * run * t,
        y = water + length * 0.25 - 4 * arc * t * (1 - t);
      const angle = Math.atan2(4 * arc * (2 * t - 1), run) * 0.89;
      const pose = Math.round((0.5 + 0.5 * Math.sin(t * 6.3 - 0.78)) * (frames.length - 1));
      const stamp = (frames[pose] ??= impression((pose - 2) * 3));
      const draw = (alpha) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, water);
        ctx.clip();
        ctx.translate(x, y);
        ctx.scale(direction, 1);
        ctx.rotate(angle);
        ctx.globalAlpha = alpha;
        ctx.drawImage(stamp, -length * 0.495, -length * 0.222, length, (length * 166) / 360);
        ctx.restore();
      };
      ctx.save();
      ctx.translate(0, water);
      ctx.scale(1, -0.27);
      ctx.translate(0, -water);
      draw(0.21);
      ctx.restore();
      draw(0.93);
    }
    function render(now) {
      if (!visible || document.hidden) return;
      frame = requestAnimationFrame(render);
      clock += previous && !held.current ? Math.min(64, now - previous) / 1000 : 0;
      previous = now;
      if (
        !dirty &&
        ((held.current && wasPaused && position.current === lastCamera) || now - lastDraw < 30)
      )
        return;
      ctx.clearRect(0, 0, w, h);
      if (clock - podStart > 6) {
        pod = passage();
        podStart = clock + range(0.9, 5.9);
      }
      if (clock >= podStart) pod.forEach((animal) => leap(clock - podStart, animal));
      const phase = (clock - birdStart) / birds.duration;
      if (phase > 1.15) {
        birds = flight();
        birdStart = clock + range(4, 15);
      } else if (phase >= 0) {
        for (let i = 0; i < birds.count; i++) {
          const f = phase - 0.067 * i;
          const x = (birds.direction === 1 ? f : 1 - f) * (w + 70) - 35;
          const flap = clock * (birds.heron ? 2.9 : 4.7) + i * 1.7;
          const y =
            h * (birds.level + 0.035 * Math.sin(f * 5 + i * 0.3)) + i * 8 + 0.9 * Math.cos(flap);
          drawBird(
            ctx,
            x,
            y,
            Math.min(1.08, Math.max(0.72, w / 1300)) * (birds.heron ? 1 : 0.76),
            birds.direction,
            flap,
            birds.heron
          );
        }
      }
      lastCamera = position.current;
      wasPaused = held.current;
      lastDraw = now;
      dirty = false;
    }
    function wake() {
      cancelAnimationFrame(frame);
      previous = 0;
      frame = requestAnimationFrame(render);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    watch.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    resize();
    wake();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      watch.disconnect();
      document.removeEventListener('visibilitychange', wake);
    };
  }, [position]);
  return <canvas ref={ref} className="breaching-pod" aria-hidden="true" />;
}
