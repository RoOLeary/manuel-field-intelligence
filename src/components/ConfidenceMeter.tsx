import type { ConfidenceLevel } from '../types';

const FILLED: Record<ConfidenceLevel, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const LABEL: Record<ConfidenceLevel, string> = {
  high: 'High confidence',
  medium: 'Medium confidence',
  low: 'Low confidence',
};

export function ConfidenceMeter({
  level,
  onDark = false,
}: {
  level: ConfidenceLevel;
  onDark?: boolean;
}) {
  const filled = FILLED[level];
  const active =
    level === 'high' ? 'bg-emerald-500' : level === 'medium' ? 'bg-amber-400' : 'bg-orange-400';
  const idle = onDark ? 'bg-white/25' : 'bg-slate-200';

  return (
    <div>
      <p className={`text-xs font-semibold ${onDark ? 'text-white/95' : 'text-manuel-navy'}`}>
        {LABEL[level]}
      </p>
      <div className="mt-1 flex gap-0.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1 w-3 rounded-full ${i <= filled ? active : idle}`}
          />
        ))}
      </div>
    </div>
  );
}
