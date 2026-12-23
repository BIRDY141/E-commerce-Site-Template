interface HawaaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function HawaaLogo({ size = 'md', showWordmark = true }: HawaaLogoProps) {
  const emblemSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${emblemSizes[size]} relative rounded-full bg-[#FCEEEF] border border-[#E4BCC5] flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="#D6A2AE"
            strokeWidth="1.2"
            strokeDasharray="195 22 40 12"
          />
          <g transform="translate(65, 25) rotate(15)" fill="#D99AA8" opacity="0.85">
            <ellipse cx="-4" cy="-2" rx="4.5" ry="2.8" transform="rotate(-25 -4 -2)" />
            <ellipse cx="4" cy="-2" rx="4.5" ry="2.8" transform="rotate(25 4 -2)" />
            <ellipse cx="-3" cy="2.5" rx="3" ry="2" transform="rotate(20 -3 2.5)" />
            <ellipse cx="3" cy="2.5" rx="3" ry="2" transform="rotate(-20 3 2.5)" />
          </g>
          <g transform="translate(24, 75) rotate(-32)" fill="none" stroke="#C78593" strokeWidth="1.5">
            <path d="M0 0 C-7 -5, -10 2, -2 2 Z" fill="#F2CDD5" />
            <path d="M0 0 C7 -5, 10 2, 2 2 Z" fill="#F2CDD5" />
            <path d="M-1 2 L-5 10" strokeLinecap="round" />
            <path d="M1 2 L5 10" strokeLinecap="round" />
            <circle cx="0" cy="1" r="1.6" fill="#B36E7C" stroke="none" />
          </g>
          <text
            x="50"
            y="59"
            textAnchor="middle"
            fill="#A86170"
            className="font-arabic"
            style={{ fontSize: '30px', fontWeight: 700 }}
          >
            حواء
          </text>
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold tracking-wide text-[#3F2B2F] ${
              size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-[26px]'
            }`}
          >
            Hawaa
          </span>
          <span className="text-[9.5px] uppercase tracking-[0.28em] text-[#A86472] mt-0.5 font-medium">
            Homewear
          </span>
        </div>
      )}
    </div>
  );
}
