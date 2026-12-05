import { useLayoutEffect, useRef, useState } from 'react';
import { createInkWash, inkStepSeconds } from '../lib/inkWash';

export function PooledInk({ painting, paused }) {
  const root = useRef(null);
  const played = useRef(false);
  const [landed, setLanded] = useState([]);
  useLayoutEffect(() => {
    const holder = root.current;
    const print = holder.querySelector('img'),
      canvas = holder.querySelector('canvas');
    const still = window.matchMedia(
      '(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)'
    );
    if (played.current || paused || still.matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0,
      started = false,
      disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.78) start();
        else if (started && !entry.isIntersecting) finish();
      },
      { threshold: [0, 0.78] }
    );
    function finish() {
      played.current = true;
      delete holder.dataset.painting;
      cancelAnimationFrame(frame);
      observer.disconnect();
    }
    function start() {
      if (disposed || played.current || started || document.hidden || !print.naturalWidth) return;
      const box = holder.getBoundingClientRect();
      const visibleHeight = Math.min(window.innerHeight, box.bottom) - Math.max(0, box.top);
      if (visibleHeight < box.height * 0.77) return;
      started = true;
      const mask = document.createElement('canvas');
      mask.width = 264;
      mask.height = Math.round((mask.width * print.naturalHeight) / print.naturalWidth);
      const paper = mask.getContext('2d', { willReadFrequently: true });
      if (!paper) {
        finish();
        return;
      }
      paper.drawImage(print, 0, 0, mask.width, mask.height);
      const wash = createInkWash(
        paper.getImageData(0, 0, mask.width, mask.height),
        painting.strokes
      );
      const glaze = document.createElement('canvas');
      glaze.width = mask.width;
      glaze.height = mask.height;
      const glazeContext = glaze.getContext('2d');
      if (!glazeContext) {
        finish();
        return;
      }
      const wetTone = glazeContext.createImageData(mask.width, mask.height);
      const film = paper.createImageData(mask.width, mask.height);
      const w = Math.min(
        print.naturalWidth,
        Math.ceil(box.width * Math.min(2, window.devicePixelRatio || 1))
      );
      canvas.width = w;
      canvas.height = Math.round((w * print.naturalHeight) / print.naturalWidth);
      const startTime = performance.now();
      let simulated = 0;
      let landedCount = 0;
      setLanded([]);
      function draw(now) {
        const elapsed = (now - startTime) / 1000;
        const previousCount = landedCount;
        while (landedCount < wash.splats.length && wash.splats[landedCount].at <= elapsed) {
          landedCount++;
        }
        if (landedCount !== previousCount) setLanded(wash.splats.slice(0, landedCount));
        if (simulated <= elapsed) {
          // Keep the nib on wall time and limit diffusion work on slower devices.
          simulated = Math.max(simulated, elapsed - 2 * inkStepSeconds);
          while (simulated <= elapsed && !wash.dry) {
            wash.step(simulated);
            simulated += inkStepSeconds;
          }
          if (wash.dry) {
            finish();
            return;
          }
          wash.writeMasks(film, wetTone);
          glazeContext.putImageData(wetTone, 0, 0);
          paper.putImageData(film, 0, 0);
          ctx.globalCompositeOperation = 'source-over';
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = 'source-in';
          ctx.drawImage(print, 0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.drawImage(glaze, 0, 0, canvas.width, canvas.height);
        }
        frame = requestAnimationFrame(draw);
      }
      holder.dataset.painting = 'wet';
      draw(startTime);
    }
    const visibility = () => {
      if (document.hidden && started) finish();
      else if (!document.hidden) start();
    };
    holder.dataset.painting = 'waiting';
    observer.observe(holder);
    print.addEventListener('load', start);
    print.addEventListener('error', finish);
    still.addEventListener('change', finish);
    document.addEventListener('visibilitychange', visibility);
    start();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      delete holder.dataset.painting;
      observer.disconnect();
      print.removeEventListener('load', start);
      print.removeEventListener('error', finish);
      still.removeEventListener('change', finish);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [painting, paused]);
  return (
    <span className="ink-painting" ref={root}>
      <img src={'/shore/' + painting.id + '.webp'} alt={painting.label} width="1620" height="540" />
      <canvas aria-hidden="true" />
      <svg className="ink-splats" viewBox="0 0 720 240" aria-hidden="true" focusable="false">
        {landed.map((drop, i) => (
          <path
            key={i}
            transform={`translate(${drop.x} ${drop.y}) rotate(${drop.angle}) scale(${drop.width} ${drop.height})`}
            opacity={drop.opacity}
            d="M-1 .14C-1.12-.36-.61-.91-.15-.94C.23-1 .48-.64.83-.43C1.16-.14 1.02.25.81.54C.64.92.08 1.05-.29.88C-.65.83-.97.56-1 .14Z"
          />
        ))}
      </svg>
    </span>
  );
}
