import { useEffect, useState } from 'react';
import { ManuelAvatar } from './ManuelAvatar';

const SLOW_AFTER_MS = 2000;

export function LoadingBubble({ label }: { label: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - started), 100);
    return () => window.clearInterval(id);
  }, []);

  const slow = elapsed >= SLOW_AFTER_MS;

  return (
    <div className="flex items-center gap-2.5">
      <ManuelAvatar size="sm" />
      <div className="wa-bubble-in max-w-[92%] flex-1 space-y-1 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1" aria-hidden>
            <span className="typing-dot" />
            <span className="typing-dot [animation-delay:160ms]" />
            <span className="typing-dot [animation-delay:320ms]" />
          </span>
          <p className="text-xs text-slate-600">{label}</p>
          <span className="ml-auto shrink-0 tabular-nums text-[10px] text-slate-400">
            {(elapsed / 1000).toFixed(1)}s
          </span>
        </div>
        {slow && (
          <p className="text-[11px] font-medium text-amber-700">
            Taking longer than usual — still working.
          </p>
        )}
      </div>
    </div>
  );
}
