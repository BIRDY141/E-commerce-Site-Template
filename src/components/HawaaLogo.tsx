import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { LogoIconStyle, SeasonalEventTheme } from '../types';

interface HawaaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  storeName?: string;
  arabicName?: string;
  subtitle?: string;
  logoUrl?: string;
  iconStyle?: LogoIconStyle;
  seasonalTheme?: SeasonalEventTheme;
}

export function HawaaLogo({
  size = 'md',
  showWordmark = true,
  storeName = 'Hawaa',
  arabicName = 'حواء',
  subtitle = 'Homewear',
  logoUrl = '',
  iconStyle = 'crest',
  seasonalTheme = 'none',
}: HawaaLogoProps) {
  const emblemSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
  };

  const initials =
    storeName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'H';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${emblemSizes[size]} relative rounded-full border flex items-center justify-center shrink-0`}
        style={{
          backgroundColor: 'var(--brand-accent-light)',
          borderColor: 'var(--brand-border)',
        }}
      >
        {/* Seasonal hat / crescent overlay on the logo */}
        {seasonalTheme === 'christmas' && (
          <svg
            viewBox="0 0 40 28"
            className="w-7 h-5 absolute -top-2.5 -right-1.5 rotate-14 drop-shadow-xs pointer-events-none"
            aria-hidden="true"
          >
            <path d="M5 21 C10 4, 24 2, 34 11 C27 12, 23 15, 22 21 Z" fill="#B8293A" />
            <rect x="3" y="19" width="21" height="5" rx="2.5" fill="#FFFFFF" stroke="#E7D8DB" strokeWidth="0.8" />
            <circle cx="34" cy="11" r="3.5" fill="#FFFFFF" stroke="#E7D8DB" strokeWidth="0.8" />
          </svg>
        )}

        {seasonalTheme === 'halloween' && (
          <svg
            viewBox="0 0 42 30"
            className="w-7 h-5 absolute -top-3 -right-1 rotate-12 drop-shadow-xs pointer-events-none"
            aria-hidden="true"
          >
            <path d="M12 22 L21 3 L29 22 Z" fill="#2E1C3B" />
            <ellipse cx="21" cy="22" rx="16" ry="3.5" fill="#2E1C3B" />
            <path d="M14 19 L28 19 L27 21.5 L15 21.5 Z" fill="#D97236" />
          </svg>
        )}

        {(seasonalTheme === 'ramadan' ||
          seasonalTheme === 'eid-fitr' ||
          seasonalTheme === 'eid-adha') && (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 absolute -top-1 -right-1 drop-shadow-xs pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M14.5 3.5 A8 8 0 1 0 20.5 16.5 A6.2 6.2 0 1 1 14.5 3.5 Z"
              fill="#D4A63E"
            />
          </svg>
        )}

        {logoUrl ? (
          <img
            src={logoUrl}
            alt={storeName}
            className="w-full h-full rounded-full object-cover"
          />
        ) : iconStyle === 'bag' ? (
          <ShoppingBag className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
        ) : iconStyle === 'heart' ? (
          <Heart className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
        ) : iconStyle === 'star' ? (
          <Star className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
        ) : iconStyle === 'monogram' || iconStyle === 'minimal' ? (
          <span
            className="font-display font-bold tracking-tight"
            style={{
              color: 'var(--brand-primary)',
              fontSize: size === 'lg' ? '26px' : size === 'sm' ? '15px' : '18px',
            }}
          >
            {initials}
          </span>
        ) : (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="41"
              fill="none"
              stroke="var(--brand-primary)"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="195 22 40 12"
            />
            <g transform="translate(65, 25) rotate(15)" fill="var(--brand-primary)" opacity="0.65">
              <ellipse cx="-4" cy="-2" rx="4.5" ry="2.8" transform="rotate(-25 -4 -2)" />
              <ellipse cx="4" cy="-2" rx="4.5" ry="2.8" transform="rotate(25 4 -2)" />
              <ellipse cx="-3" cy="2.5" rx="3" ry="2" transform="rotate(20 -3 2.5)" />
              <ellipse cx="3" cy="2.5" rx="3" ry="2" transform="rotate(-20 3 2.5)" />
            </g>
            <g
              transform="translate(24, 75) rotate(-32)"
              fill="none"
              stroke="var(--brand-primary)"
              strokeWidth="1.5"
            >
              <path d="M0 0 C-7 -5, -10 2, -2 2 Z" fill="var(--brand-accent-light)" />
              <path d="M0 0 C7 -5, 10 2, 2 2 Z" fill="var(--brand-accent-light)" />
              <path d="M-1 2 L-5 10" strokeLinecap="round" />
              <path d="M1 2 L5 10" strokeLinecap="round" />
              <circle cx="0" cy="1" r="1.6" fill="var(--brand-primary)" stroke="none" />
            </g>
            <text
              x="50"
              y="59"
              textAnchor="middle"
              fill="var(--brand-primary)"
              className={arabicName ? 'font-arabic' : 'font-display'}
              style={{ fontSize: arabicName ? '30px' : '32px', fontWeight: 700 }}
            >
              {arabicName || initials}
            </text>
          </svg>
        )}
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold tracking-wide ${
              size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-[26px]'
            }`}
            style={{ color: 'var(--brand-text)' }}
          >
            {storeName}
          </span>
          {subtitle && (
            <span
              className="text-[9.5px] uppercase tracking-[0.28em] mt-0.5 font-medium"
              style={{ color: 'var(--brand-primary)' }}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
