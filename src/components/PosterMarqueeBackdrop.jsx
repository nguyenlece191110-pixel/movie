import React, { useEffect, useMemo, useRef } from 'react';
import { MOVIES_CATALOG } from '../data/catalog';

const MAX_DELTA_SEC = 0.05; // Clamp frame deltas so slow/stalled devices never jump or speed up

export default function PosterMarqueeBackdrop() {
  const trackRefs = useRef([]);

  const posterRows = useMemo(() => {
    const valid = MOVIES_CATALOG.filter((m) => m.posterUrl);
    if (valid.length === 0) return [];
    const perRow = 8;
    // Ultra-calm constant pixel-per-second drift speeds (identical on 60Hz, 120Hz, 144Hz & mobile)
    const speedsPxPerSec = [8, 6.5, 9, 6, 7.5];

    return [0, 1, 2, 3, 4].map((rowIdx) => {
      const start = (rowIdx * 6) % valid.length;
      const items = [];
      for (let i = 0; i < perRow; i += 1) {
        items.push(valid[(start + i) % valid.length]);
      }
      return {
        id: rowIdx,
        speed: speedsPxPerSec[rowIdx],
        items,
        hideOnMobile: rowIdx === 4,
      };
    });
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const offsets = posterRows.map(() => 0);
    const halfWidths = posterRows.map(() => 0);
    let speedScale = window.innerWidth < 640 ? 0.65 : 1;
    let lastTime = null; // Strictly use rAF's own monotonic timestamp (fixes Safari/iOS drift)
    let rafId = 0;
    let isVisible = !document.hidden;

    const measureAll = () => {
      speedScale = window.innerWidth < 640 ? 0.65 : 1;
      for (let i = 0; i < posterRows.length; i += 1) {
        const el = trackRefs.current[i];
        halfWidths[i] = el ? el.scrollWidth / 2 : 0;
      }
    };

    measureAll();

    // Cache measurements outside the animation loop (zero forced reflow per frame)
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureAll);
      trackRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
    }
    window.addEventListener('resize', measureAll, { passive: true });

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      lastTime = null;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const tick = (now) => {
      if (isVisible) {
        if (lastTime === null) {
          lastTime = now;
        } else {
          const dt = Math.min(Math.max((now - lastTime) / 1000, 0), MAX_DELTA_SEC);
          lastTime = now;

          for (let i = 0; i < posterRows.length; i += 1) {
            const el = trackRefs.current[i];
            const halfWidth = halfWidths[i];
            if (!el || halfWidth <= 0) continue;

            offsets[i] -= posterRows[i].speed * speedScale * dt;
            if (-offsets[i] >= halfWidth) {
              offsets[i] += halfWidth;
            }
            el.style.transform = `translate3d(${offsets[i].toFixed(2)}px, 0, 0)`;
          }
        }
      } else {
        lastTime = null;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureAll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [posterRows]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-[-18%] flex flex-col justify-center gap-[12px] -rotate-[5deg] scale-[1.08] opacity-85"
        style={{ contain: 'layout style paint' }}
      >
        {posterRows.map((row, rowIdx) => (
          <div
            key={row.id}
            className={`w-full overflow-hidden ${row.hideOnMobile ? 'hidden sm:block' : ''}`}
          >
            <div
              ref={(el) => {
                trackRefs.current[rowIdx] = el;
              }}
              className="flex w-max will-change-transform"
              style={{ backfaceVisibility: 'hidden', transform: 'translate3d(0px, 0, 0)' }}
            >
              {[0, 1].map((dup) => (
                <div
                  key={`${row.id}-track-${dup}`}
                  className="flex shrink-0 gap-[12px] pr-[12px]"
                >
                  {row.items.map((movie, idx) => (
                    <div
                      key={`${row.id}-${dup}-${movie.id}-${idx}`}
                      className="w-[104px] sm:w-[138px] lg:w-[162px] aspect-[2/3] shrink-0 rounded-[6px] overflow-hidden bg-[#141414] border border-white/10"
                    >
                      <img
                        src={movie.posterUrl}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Single clean vignette scrim overlay (zero per-image GPU filter cost) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.48) 55%, rgba(0,0,0,0.68) 100%), linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.14) 28%, rgba(0,0,0,0.2) 72%, rgba(0,0,0,0.84) 100%)',
        }}
      />
    </div>
  );
}
