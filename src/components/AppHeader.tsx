import { ChevronLeft, RotateCcw } from 'lucide-react';

export function AppHeader({
  brand,
  model,
  onBack,
  onReset,
}: {
  brand: string;
  model: string;
  onBack: () => void;
  onReset: () => void;
}) {
  return (
    <header className="flex shrink-0 items-center gap-2.5 bg-surface px-4 pb-2 pt-2 text-manuel-navy">
      <button
        type="button"
        onClick={onBack}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-card-line"
        aria-label="Back"
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={2} />
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] text-manuel-slate">{brand} · question</p>
        <p className="truncate text-[16px] font-semibold leading-tight">{model}</p>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] font-medium ring-1 ring-manuel-navy"
      >
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.25} />
        Reset
      </button>
    </header>
  );
}
