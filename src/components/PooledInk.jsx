import { useLayoutEffect, useRef } from 'react';
import { createInkWash, inkStepSeconds } from '../lib/inkWash';

const dropShape =
  'M-1 .14C-1.12-.36-.61-.91-.15-.94C.23-1 .48-.64.83-.43C1.16-.14 1.02.25.81.54C.64.92.08 1.05-.29.88C-.65.83-.97.56-1 .14Z';

export function InkPressureFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <filter id="ink-pressure" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
          {/* Only a broad stroke carries enough ink in its neighbourhood to spread. */}
          <feGaussianBlur in="SourceAlpha" stdDeviation=".0055 .0165" />
          <feComponentTransfer result="pressure">
            <feFuncA type="linear" slope="5" intercept="-1.5" />
          </feComponentTransfer>
          <feMorphology in="SourceGraphic" operator="dilate" radius=".0028 .0084" />
          <feComposite in2="pressure" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

function drawSplats(ctx, drops, elapsed, shape) {
  ctx.save();
  ctx.scale(ctx.canvas.width / 720, ctx.canvas.height / 240);
  ctx.fillStyle = '#433e37';
  for (const drop of drops) {
    if (drop.at > elapsed) break;
    const age = elapsed - drop.at;
    const travel = Math.min(1, age / (0.065 + drop.distance * 0.002));
    const spread = Math.min(1, Math.max(0, (age - 0.065 - drop.distance * 0.002) / 0.07));
    ctx.save();
    ctx.translate(drop.x, drop.y);
    ctx.rotate((drop.angle * Math.PI) / 180);
    ctx.translate(-drop.distance * (1 - travel) ** 2, -2.4 * travel * (1 - travel));
    ctx.scale(drop.width * (0.7 + 0.3 * spread), drop.height * (0.52 + 0.48 * spread));
    ctx.globalAlpha = drop.opacity;
    ctx.fill(shape);
    ctx.restore();
  }
  ctx.restore();
}

export function PooledInk({ painting, paused, loading = 'eager' }) {
  const root = useRef(null);
  const played = useRef(false);
  useLayoutEffect(() => {
    const holder = root.current;
    const print = holder.querySelector('img');
    const canvas = holder.querySelector('canvas');
    const still = window.matchMedia(
      '(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)'
    );
    if (played.current || paused || still.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0,
      started = false,
      disposed = false,
      inView = false;
    let dryResize;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.78;
        if (inView) start();
        else if (started && !entry.isIntersecting) finish();
      },
      { threshold: [0, 0.78] }
    );
    function finish() {
      played.current = true;
      delete holder.dataset.painting;
      cancelAnimationFrame(frame);
      observer.disconnect();
      dryResize?.disconnect();
    }
    async function start() {
      if (!inView || disposed || played.current || started || document.hidden) return;
      started = true;
      try {
        await print.decode();
      } catch {
        if (!disposed) finish();
        return;
      }
      if (disposed || played.current) return;
      if (!inView || document.hidden) {
        started = false;
        return;
      }
      const mask = document.createElement('canvas');
      mask.width = 264;
      mask.height = Math.round((mask.width * print.naturalHeight) / print.naturalWidth);
      const paper = mask.getContext('2d', { willReadFrequently: true });
      const glaze = document.createElement('canvas');
      glaze.width = mask.width;
      glaze.height = mask.height;
      const glazeContext = glaze.getContext('2d');
      if (!paper || !glazeContext) {
        finish();
        return;
      }
      paper.drawImage(print, 0, 0, mask.width, mask.height);
      const wash = createInkWash(
        paper.getImageData(0, 0, mask.width, mask.height),
        painting.strokes
      );
      const wetTone = glazeContext.createImageData(mask.width, mask.height);
      const film = paper.createImageData(mask.width, mask.height);
      function sizePaper(width) {
        const pixels = Math.min(
          print.naturalWidth,
          Math.ceil(width * Math.min(2, window.devicePixelRatio || 1))
        );
        const height = Math.round((pixels * print.naturalHeight) / print.naturalWidth);
        if (!pixels || (canvas.width === pixels && canvas.height === height)) return false;
        canvas.width = pixels;
        canvas.height = height;
        return true;
      }
      sizePaper(holder.getBoundingClientRect().width);
      const drop = new Path2D(dropShape);
      let previous = null,
        elapsed = 0,
        simulated = 0;
      function draw(now) {
        // Measure visible frames. Decoding and first-paint stalls must not consume the signature.
        if (previous !== null) elapsed += Math.min(0.08, (now - previous) / 1000);
        previous = now;
        if (simulated <= elapsed) {
          simulated = Math.max(simulated, elapsed - 2 * inkStepSeconds);
          while (simulated <= elapsed && !wash.dry) {
            wash.step(simulated);
            simulated += inkStepSeconds;
          }
          ctx.globalCompositeOperation = 'source-over';
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(print, 0, 0, canvas.width, canvas.height);
          if (!wash.dry) {
            wash.writeMasks(film, wetTone);
            paper.putImageData(film, 0, 0);
            glazeContext.putImageData(wetTone, 0, 0);
            ctx.globalCompositeOperation = 'destination-in';
            ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'source-atop';
            ctx.drawImage(glaze, 0, 0, canvas.width, canvas.height);
          }
          ctx.globalCompositeOperation = 'source-over';
          drawSplats(ctx, wash.splats, elapsed, drop);
          if (wash.dry) {
            played.current = true;
            holder.dataset.painting = 'dry';
            observer.disconnect();
            // Reprint the settled marks at the new resolution after a resize or rotation.
            const drops = wash.splats;
            dryResize = new ResizeObserver(([entry]) => {
              if (!sizePaper(entry.contentRect.width)) return;
              ctx.drawImage(print, 0, 0, canvas.width, canvas.height);
              drawSplats(ctx, drops, Infinity, drop);
            });
            dryResize.observe(holder);
            return;
          }
        }
        frame = requestAnimationFrame(draw);
      }
      holder.dataset.painting = 'wet';
      frame = requestAnimationFrame(draw);
    }
    const visibility = () => {
      if (document.hidden && started && !played.current) finish();
      else if (!document.hidden) start();
    };
    holder.dataset.painting = 'waiting';
    observer.observe(holder);
    still.addEventListener('change', finish);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      delete holder.dataset.painting;
      observer.disconnect();
      dryResize?.disconnect();
      still.removeEventListener('change', finish);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [painting, paused]);
  return (
    <span className="ink-painting" ref={root}>
      <img
        src={'/shore/' + painting.id + '.webp'}
        alt={painting.label}
        loading={loading}
        width="1620"
        height="540"
      />
      <canvas aria-hidden="true" />
    </span>
  );
}
