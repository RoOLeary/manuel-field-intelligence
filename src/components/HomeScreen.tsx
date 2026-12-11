import { BadgeCheck, Bell, Camera, ChevronRight, LayoutGrid, Lightbulb, Mic, Search } from 'lucide-react';
import type { Appliance } from '../types';
import { ManuelAvatar } from './ManuelAvatar';

export function HomeScreen({
  appliances,
  fieldIntelOn,
  tipsGiven,
  endorsementsGiven,
  onScan,
  onOpenAppliance,
}: {
  appliances: Appliance[];
  fieldIntelOn: boolean;
  tipsGiven: number;
  endorsementsGiven: number;
  onScan: () => void;
  onOpenAppliance: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4 px-4 pb-20 pt-2">
      <div className="flex items-center gap-3">
        <ManuelAvatar size="md" />
        <p className="flex-1 text-[22px] font-semibold leading-tight text-manuel-navy">
          Hi. Which appliance are you at?
        </p>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-manuel-navy ring-1 ring-card-line">
          <Bell className="h-5 w-5" strokeWidth={1.75} />
        </span>
      </div>

      {fieldIntelOn && (
      <div className="flex flex-wrap gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium tabular-nums text-manuel-navy ring-1 ring-card-line"
          title="Field tips you have shared (simulated)"
        >
          <Lightbulb className="h-3.5 w-3.5 text-manuel-blue" strokeWidth={2} aria-hidden />
          {tipsGiven} {tipsGiven === 1 ? 'tip' : 'tips'}
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium tabular-nums text-manuel-navy ring-1 ring-card-line"
          title="Answers you endorsed for your models (simulated)"
        >
          <BadgeCheck className="h-3.5 w-3.5 text-manuel-blue" strokeWidth={2.5} aria-hidden />
          {endorsementsGiven} {endorsementsGiven === 1 ? 'endorsement' : 'endorsements'}
        </span>
      </div>
      )}

      <button
        type="button"
        onClick={onScan}
        className="flex flex-col items-center rounded-3xl bg-[#e03000] px-4 pb-7 pt-6 text-white"
      >
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
          <Camera className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <span className="mt-4 text-[20px] font-semibold">Scan the rating plate</span>
        <span className="mt-1 text-[13px] text-white/85">Brand and type in one go</span>
      </button>

      <div className="flex items-center gap-3 text-[13px] text-manuel-slate">
        <span className="h-px flex-1 bg-card-line" />
        or type
        <span className="h-px flex-1 bg-card-line" />
      </div>

      <div className="app-card flex min-h-12 items-center gap-2.5 !rounded-2xl px-4">
        <Search className="h-4.5 w-4.5 text-manuel-slate" strokeWidth={2} />
        <span className="flex-1 text-[15px] text-manuel-slate">Brand, type, fault or your question</span>
        <Mic className="h-4.5 w-4.5 text-manuel-slate" strokeWidth={2} />
      </div>

      <p className="flex items-center justify-center gap-2 text-[15px] font-medium text-manuel-navy">
        <LayoutGrid className="h-4.5 w-4.5" strokeWidth={1.75} />
        Browse brands
        <ChevronRight className="h-4 w-4" strokeWidth={2} />
      </p>

      <div>
        <p className="mb-2 text-[13px] text-manuel-slate">Recent</p>
        <div className="app-card divide-y divide-card-line overflow-hidden">
          {appliances.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onOpenAppliance(a.id)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-manuel-tint"
            >
              <span className="flex-1 text-[15px] font-medium text-manuel-navy">
                {a.family} {a.generation}
              </span>
              <ChevronRight className="h-5 w-5 text-manuel-slate" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
