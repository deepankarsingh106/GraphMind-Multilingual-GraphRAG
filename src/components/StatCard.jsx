import React from 'react';

const ACCENT_MAP = {
  indigo: {
    iconBox: 'bg-[#818CF8]/12 border-[#818CF8]/25 text-[#818CF8]',
    dot: 'bg-[#818CF8]',
  },
  sky: {
    iconBox: 'bg-[#38BDF8]/12 border-[#38BDF8]/25 text-[#38BDF8]',
    dot: 'bg-[#38BDF8]',
  },
  emerald: {
    iconBox: 'bg-[#34D399]/12 border-[#34D399]/25 text-[#34D399]',
    dot: 'bg-[#34D399]',
  },
  amber: {
    iconBox: 'bg-[#FBBF24]/12 border-[#FBBF24]/25 text-[#FBBF24]',
    dot: 'bg-[#FBBF24]',
  },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'indigo',
  hint,
}) {
  const theme = ACCENT_MAP[accent] || ACCENT_MAP.indigo;

  return (
    <div className="rounded-xl border border-[#263449] bg-[#151F32] p-5 transition-colors hover:border-[#354863] hover:bg-[#172338]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
            <p className="truncate text-xs font-medium text-[#94A3B8]">{label}</p>
          </div>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[#F1F5F9]">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-[#94A3B8]">{hint}</p>}
        </div>

        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${theme.iconBox}`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </div>
  );
}
