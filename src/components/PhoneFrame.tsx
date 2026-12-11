import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const PHONE_W = 390;
const PHONE_H = 844;

export function PhoneFrame({
  phone,
  onToggle,
  children,
}: {
  phone: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => {
      setScale(Math.min(1, stage.clientWidth / PHONE_W, stage.clientHeight / PHONE_H));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [phone]);

  return (
    <div className="flex min-h-dvh flex-col items-center bg-surface px-3 py-3 md:py-4">
      <div className="mb-3 flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
        <button
          type="button"
          aria-pressed={phone}
          onClick={() => !phone && onToggle()}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
            phone ? 'bg-manuel-blue text-white' : 'text-slate-500 hover:text-manuel-navy'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          Phone
        </button>
        <button
          type="button"
          aria-pressed={!phone}
          onClick={() => phone && onToggle()}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
            !phone ? 'bg-manuel-blue text-white' : 'text-slate-500 hover:text-manuel-navy'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" />
          Full
        </button>
      </div>

      {phone ? (
        <div ref={stageRef} className="flex min-h-0 w-full flex-1 items-center justify-center">
          <div style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
            <div className="phone-bezel" style={{ transform: `scale(${scale})` }}>
              <div className="phone-screen">
                <div className="phone-status" aria-hidden>
                  <span>9:41</span>
                  <span className="phone-island" />
                  <span className="flex items-center justify-end gap-1">
                    <span className="inline-block h-2 w-3.5 rounded-[1px] bg-manuel-navy/90" />
                    <span className="inline-block h-2 w-4 rounded-sm ring-1 ring-manuel-navy/80" />
                  </span>
                </div>
                {children}
                <div className="phone-home" aria-hidden />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 w-full max-w-lg flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:max-w-xl">
          {children}
        </div>
      )}
    </div>
  );
}
