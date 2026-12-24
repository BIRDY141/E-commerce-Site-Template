import type { SeasonalEventTheme } from '../types';

interface SeasonalDecorProps {
  theme: SeasonalEventTheme;
}

const SNOWFLAKES = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 5.1 + (i % 3) * 2) % 98}%`,
  size: 6 + (i % 4) * 3,
  duration: `${8 + (i % 6) * 2.1}s`,
  delay: `-${(i * 1.3) % 10}s`,
}));

const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 6.3 + 2) % 96}%`,
  duration: `${9 + (i % 5) * 2}s`,
  delay: `-${(i * 1.4) % 9}s`,
  color: i % 3 === 0 ? '#D4AF37' : i % 3 === 1 ? '#2E7D67' : '#E8C58E',
}));

function FanoosLantern({
  height = 46,
  gold = '#C99B3B',
  glow = '#FCE7A2',
  delay = '0s',
}: {
  height?: number;
  gold?: string;
  glow?: string;
  delay?: string;
}) {
  return (
    <div className="animate-lantern flex flex-col items-center" style={{ animationDelay: delay }}>
      <div className="w-[1.5px] bg-[#C99B3B]/65" style={{ height: `${height}px` }} />
      <svg width="26" height="42" viewBox="0 0 26 42" fill="none" aria-hidden="true">
        <path d="M10 3 C10 1, 16 1, 16 3" stroke={gold} strokeWidth="1.5" />
        <path d="M8 9 L13 3 L18 9 Z" fill={gold} />
        <rect x="6" y="9" width="14" height="2" rx="1" fill={gold} />
        <path
          d="M7 11 L5 29 L13 35 L21 29 L19 11 Z"
          fill={glow}
          fillOpacity="0.45"
          stroke={gold}
          strokeWidth="1.4"
        />
        <path d="M13 11 L13 34" stroke={gold} strokeWidth="0.9" opacity="0.7" />
        <circle cx="13" cy="21" r="3" fill={glow} />
        <path d="M9 35 L13 40 L17 35" stroke={gold} strokeWidth="1.4" fill="none" />
      </svg>
    </div>
  );
}

export function SeasonalDecor({ theme }: SeasonalDecorProps) {
  if (theme === 'none') return null;

  if (theme === 'christmas') {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="animate-snowfall absolute -top-6 rounded-full bg-white shadow-[0_0_6px_rgba(180,205,220,0.85)] border border-[#DCE7EE]"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'halloween') {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
        {[12, 24, 38, 55, 70].map((topPct, idx) => (
          <svg
            key={idx}
            viewBox="0 0 40 20"
            width={24 + (idx % 3) * 6}
            className="animate-bat absolute left-0 text-[#3B234A]"
            style={{
              top: `${topPct}%`,
              animationDuration: `${14 + idx * 3}s`,
              animationDelay: `-${idx * 3.1}s`,
            }}
            fill="currentColor"
          >
            <path d="M20 13 C17 8, 10 6, 2 10 C6 12, 9 14, 11 16 C14 14, 17 14, 20 17 C23 14, 26 14, 29 16 C31 14, 34 12, 38 10 C30 6, 23 8, 20 13 Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (theme === 'ramadan') {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-24 z-30 overflow-hidden" aria-hidden="true">
        <div className="max-w-7xl mx-auto px-4 flex items-start justify-between opacity-90">
          <div className="flex items-start gap-6 sm:gap-10">
            <FanoosLantern height={28} delay="0s" />
            <div className="hidden sm:block">
              <FanoosLantern height={48} delay="0.8s" />
            </div>
          </div>

          <div className="flex items-start gap-6 sm:gap-10">
            <div className="hidden sm:block">
              <FanoosLantern height={44} delay="1.2s" />
            </div>
            <FanoosLantern height={26} delay="0.4s" />
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'eid-fitr' || theme === 'eid-adha') {
    const lanternGold = theme === 'eid-fitr' ? '#C99B3B' : '#B5803A';
    const lanternGlow = theme === 'eid-fitr' ? '#D6F5E8' : '#FBE4B4';

    return (
      <>
        <div className="pointer-events-none fixed inset-x-0 top-24 z-30 overflow-hidden" aria-hidden="true">
          <div className="max-w-7xl mx-auto px-6 flex items-start justify-between opacity-85">
            <FanoosLantern height={22} gold={lanternGold} glow={lanternGlow} delay="0.2s" />
            <FanoosLantern height={26} gold={lanternGold} glow={lanternGlow} delay="1s" />
          </div>
        </div>
        <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
          {CONFETTI.map((piece, idx) => (
            <span
              key={idx}
              className="animate-confetti absolute -top-4 rounded-xs"
              style={{
                left: piece.left,
                width: idx % 2 === 0 ? '6px' : '5px',
                height: idx % 2 === 0 ? '10px' : '5px',
                backgroundColor:
                  theme === 'eid-adha'
                    ? idx % 2 === 0
                      ? '#C59348'
                      : '#7B8F6B'
                    : piece.color,
                animationDuration: piece.duration,
                animationDelay: piece.delay,
              }}
            />
          ))}
        </div>
      </>
    );
  }

  return null;
}
