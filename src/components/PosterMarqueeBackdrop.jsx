import React, { useMemo } from 'react';
import { MOVIES_CATALOG } from '../data/catalog';

export default function PosterMarqueeBackdrop() {
  const posterRows = useMemo(() => {
    const valid = MOVIES_CATALOG.filter((m) => m.posterUrl);
    if (valid.length === 0) return [];
    const perRow = 10;
    const durations = [240, 280, 260, 300, 270];
    return [0, 1, 2, 3, 4].map((rowIdx) => {
      const start = (rowIdx * 7) % valid.length;
      const items = [];
      for (let i = 0; i < perRow; i += 1) {
        items.push(valid[(start + i) % valid.length]);
      }
      return {
        id: rowIdx,
        direction: 'poster-marquee-left',
        duration: durations[rowIdx],
        items,
      };
    });
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-18%] flex flex-col justify-center gap-[12px] -rotate-[5deg] scale-[1.08] opacity-90"
      >
        {posterRows.map((row) => (
          <div key={row.id} className="w-full overflow-hidden">
            <div
              className={row.direction}
              style={{
                '--marquee-duration': `${row.duration}s`,
                animationDuration: `${row.duration}s`,
              }}
            >
              {[0, 1].map((dup) => (
                <div
                  key={`${row.id}-track-${dup}`}
                  className="flex shrink-0 gap-[12px] pr-[12px]"
                >
                  {row.items.map((movie, idx) => (
                    <div
                      key={`${row.id}-${dup}-${movie.id}-${idx}`}
                      className="w-[128px] sm:w-[152px] lg:w-[172px] aspect-[2/3] shrink-0 rounded-[6px] overflow-hidden bg-[#141414] border border-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
                    >
                      <img
                        src={movie.posterUrl}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover brightness-[0.95] contrast-[1.05]"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.46) 55%, rgba(0,0,0,0.66) 100%), linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 28%, rgba(0,0,0,0.18) 72%, rgba(0,0,0,0.82) 100%)',
        }}
      />
    </>
  );
}
