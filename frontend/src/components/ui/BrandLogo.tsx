export function BrandLogo({
  devanagari,
  name,
  tagline,
  compact = false,
}: {
  devanagari: string;
  name: string;
  tagline?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#20C997] via-[#14213D] to-[#F4A261] p-[2px] shadow-sm">
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#14213D]">
          <svg
            viewBox="0 0 36 24"
            className="h-5 w-7"
            fill="none"
            aria-hidden="true"
          >
            {/* Bridge arch from Gross (left) to Real Profit (right) */}
            <path
              d="M3 18C9 6 27 6 33 18"
              stroke="#20C997"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M2 19H34"
              stroke="#F4A261"
              strokeWidth="1.8"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            <circle cx="5" cy="18" r="2" fill="#F4A261" />
            <circle cx="31" cy="18" r="2.2" fill="#20C997" />
          </svg>
        </div>
      </div>

      <div className="min-w-0">
        <div className="font-display text-xl font-extrabold leading-none tracking-tight text-white">
          {devanagari}
        </div>
        <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
          {name}
        </div>
        {!compact && tagline && (
          <div className="mt-0.5 truncate text-[11px] text-[#20C997]">{tagline}</div>
        )}
      </div>
    </div>
  );
}
