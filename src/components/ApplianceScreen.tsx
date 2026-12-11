import {
  Award,
  BadgeCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Keyboard,
  MessageCircle,
  Lightbulb,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { rankedTips } from '../dataset';
import type { Appliance, ApplianceInsights, Contributor } from '../types';

function EngagementRing({ score }: { score: number }) {
  const size = 52;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score)) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-manuel-tint"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="stroke-manuel-blue"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-manuel-navy">
        {score}
      </span>
    </div>
  );
}

function ToggleSwitch({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        on ? 'bg-manuel-blue' : 'bg-card-line'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
          on ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function ApplianceScreen({
  appliance,
  tenant,
  records,
  insights,
  goToContributor,
  onBack,
  onAsk,
  onAskQuestion,
  fieldIntelOn,
  onToggleFieldIntel,
  onAddTip,
  onLikeTip,
  onLikeRecent,
  onOpenProfile,
}: {
  appliance: Appliance;
  tenant: string;
  records: { validated: number; gaps: number; updated: boolean };
  insights: ApplianceInsights;
  goToContributor?: Contributor;
  onBack: () => void;
  onAsk: () => void;
  onAskQuestion: (question: string) => void;
  fieldIntelOn: boolean;
  onToggleFieldIntel: () => void;
  onAddTip: (text: string) => void;
  onLikeTip: (index: number) => void;
  onLikeRecent: (index: number) => void;
  onOpenProfile: (idOrName: string) => void;
}) {
  const recognized = (goToContributor?.validatedContributions ?? 0) >= 6;
  const brand = appliance.family.split(' ')[0];
  const recordLine = [
    `${records.validated} validated`,
    records.gaps ? `${records.gaps} gap` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex flex-col gap-4 px-4 pb-20 pt-2">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-manuel-navy ring-1 ring-card-line"
          aria-label="Back"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] text-manuel-slate">{brand}</p>
          <p className="truncate text-[16px] font-semibold leading-tight text-manuel-navy">
            {appliance.model} {appliance.generation}
          </p>
        </div>
        <button type="button" onClick={onBack} className="text-[14px] font-medium text-manuel-blue">
          Other appliance
        </button>
      </div>

      <button
        type="button"
        onClick={onAsk}
        className="flex min-h-16 items-center gap-3 rounded-full bg-white px-5 text-[16px] font-medium text-manuel-blue shadow-[0_4px_16px_rgb(1_32_63/0.08)] ring-1 ring-card-line"
      >
        <Sparkles className="h-5 w-5" strokeWidth={1.75} />
        Ask Manuel
      </button>

      <div className="app-card px-4 py-3.5">
        <p className="text-[14px] text-manuel-navy">Fault?</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <span className="flex min-h-13 items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-manuel-blue ring-1 ring-card-line">
            <Keyboard className="h-5 w-5" strokeWidth={1.75} />
            Enter the code
          </span>
          <span className="flex min-h-13 items-center justify-center gap-2 rounded-2xl text-[15px] font-medium text-manuel-blue ring-1 ring-card-line">
            <CircleHelp className="h-5 w-5" strokeWidth={1.75} />
            No code
          </span>
        </div>
      </div>

      <div className="app-card divide-y divide-card-line overflow-hidden">
        <MenuRow icon={Wrench} label="Parts" />
        <MenuRow icon={SlidersHorizontal} label="Settings" />
        <MenuRow icon={BookOpen} label="Manual" />
        <MenuRow
          icon={ShieldCheck}
          label="Company records"
          detail={`${tenant} · ${recordLine}`}
          badge={records.updated ? 'Updated' : undefined}
        />
      </div>

      <section className="app-card flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[14px] font-medium text-manuel-navy">
            Field intelligence
            <span className="rounded-full bg-manuel-blue px-2 py-0.5 text-[10px] font-semibold leading-none text-white">
              New
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-manuel-slate">
            Social proof from {tenant} technicians on this unit
          </p>
        </div>
        <ToggleSwitch
          on={fieldIntelOn}
          onToggle={onToggleFieldIntel}
          label="Field intelligence"
        />
      </section>

      {fieldIntelOn && (
        <p className="px-1 text-[12px] font-medium text-manuel-slate">On this unit at {tenant}</p>
      )}

      {fieldIntelOn && (
        <section className="app-card flex gap-3 px-4 py-3">
          <EngagementRing score={insights.engagement.score} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-manuel-navy">Engagement on this unit</p>
            <p className="mt-0.5 text-[11px] leading-snug text-manuel-slate">
              {insights.engagement.questionsThisWeek} questions · {insights.tips.length}{' '}
              {insights.tips.length === 1 ? 'tip' : 'tips'} · {insights.engagement.endorsements}{' '}
              {insights.engagement.endorsements === 1 ? 'endorsement' : 'endorsements'}
            </p>
          </div>
        </section>
      )}

      {fieldIntelOn && goToContributor && insights.goToPerson.suggestedQuestion && (
        <button
          type="button"
          onClick={() => onOpenProfile(goToContributor.id)}
          className="app-card flex w-full items-center gap-3 px-4 py-3 text-left"
        >
          {goToContributor.avatarSrc ? (
            <img
              src={goToContributor.avatarSrc}
              alt={goToContributor.name}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-card-line"
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-manuel-blue-light text-manuel-blue">
              <UserRound className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-manuel-navy">
              <Award className="h-3.5 w-3.5 text-manuel-blue" strokeWidth={2} aria-hidden />
              Go To
              {recognized && (
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-manuel-blue text-white"
                  title="Recognised contributor"
                >
                  <BadgeCheck className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden />
                </span>
              )}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold text-manuel-blue">{goToContributor.name}</span>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-manuel-tint px-2 py-0.5 text-[11px] font-medium tabular-nums text-manuel-navy ring-1 ring-card-line"
                title="Field tips this technician has shared on this unit (simulated)"
              >
                <Lightbulb className="h-3 w-3 text-manuel-blue" strokeWidth={2.5} aria-hidden />
                {insights.goToPerson.tipCount}{' '}
                {insights.goToPerson.tipCount === 1 ? 'tip' : 'tips'}
              </span>
            </span>
            <span className="mt-0.5 block text-[11px] text-manuel-slate">{insights.goToPerson.reason}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-manuel-slate" strokeWidth={1.75} />
        </button>
      )}

      {fieldIntelOn && insights.topQuestions.length > 0 && (
        <section className="app-card overflow-hidden px-4 py-3">
          <p className="flex items-center gap-2 text-[13px] font-medium text-manuel-navy">
            <TrendingUp className="h-4 w-4 text-manuel-blue" strokeWidth={1.75} aria-hidden />
            Top questions on this unit
          </p>
          <ul className="mt-2 divide-y divide-card-line">
            {insights.topQuestions.map((q) => (
              <li key={q.text}>
                <button
                  type="button"
                  onClick={() => onAskQuestion(q.text)}
                  className="flex w-full items-center gap-2 py-2.5 text-left"
                >
                  <span className="min-w-0 flex-1 text-[14px] leading-snug text-manuel-navy">
                    {q.text}
                  </span>
                  <span className="shrink-0 text-[11px] font-medium text-manuel-slate">
                    {q.askCount}×
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-manuel-slate" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {fieldIntelOn && insights.recentQuestions.length > 0 && (
        <section className="app-card overflow-hidden px-4 py-3">
          <p className="flex items-center gap-2 text-[13px] font-medium text-manuel-navy">
            <MessageCircle className="h-4 w-4 text-manuel-blue" strokeWidth={1.75} aria-hidden />
            Others recently asked
          </p>
          <ul className="mt-2 space-y-2">
            {insights.recentQuestions.map((q, index) => (
              <li key={`${q.technician}-${q.text}`} className="rounded-xl bg-manuel-tint px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => onAskQuestion(q.text)}
                  className="w-full text-left"
                >
                  <p className="text-[14px] leading-snug text-manuel-navy">{q.text}</p>
                </button>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-manuel-slate">
                  <span className="min-w-0 truncate">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(q.technician)}
                      className="font-medium text-manuel-blue"
                    >
                      {q.technician}
                    </button>
                    {' · '}
                    {q.relativeTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => onLikeRecent(index)}
                    aria-pressed={Boolean(q.liked)}
                    aria-label={q.liked ? 'Remove useful mark' : 'Mark useful'}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-medium tabular-nums ring-1 transition-colors active:scale-95 ${
                      q.liked
                        ? 'bg-manuel-orange text-white ring-manuel-orange'
                        : 'bg-white text-manuel-navy ring-card-line'
                    }`}
                  >
                    <ThumbsUp
                      className={`h-3 w-3 ${q.liked ? 'text-white' : 'text-manuel-orange'}`}
                      strokeWidth={2.4}
                      fill={q.liked ? 'currentColor' : 'none'}
                      aria-hidden
                    />
                    {q.usefulCount}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {fieldIntelOn && (
        <section className="app-card overflow-hidden px-4 py-3">
          <p className="flex items-center gap-2 text-[13px] font-medium text-manuel-navy">
            <Lightbulb className="h-4 w-4 text-manuel-blue" strokeWidth={1.75} aria-hidden />
            Tips
          </p>
          <p className="mt-0.5 text-[11px] text-manuel-slate">
            Tips from {tenant} technicians on this unit, ranked by useful marks — not company
            records or validated procedures.
          </p>
          <ul className="mt-2 space-y-2">
            {rankedTips(insights.tips).map(({ tip: r, index }) => (
              <li
                key={`${r.technician}-${r.text}`}
                className={`rounded-xl bg-manuel-tint px-3 py-2.5 ${
                  r.mine ? 'ring-1 ring-manuel-blue/40' : ''
                }`}
              >
                <p className="text-[14px] leading-snug text-manuel-navy">{r.text}</p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-manuel-slate">
                  <span className="min-w-0 truncate">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(r.technician)}
                      className="font-medium text-manuel-blue"
                    >
                      {r.technician}
                    </button>
                    {' · '}
                    {r.relativeTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => onLikeTip(index)}
                    aria-pressed={Boolean(r.liked)}
                    aria-label={r.liked ? 'Remove useful mark' : 'Mark useful'}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-medium tabular-nums ring-1 transition-colors active:scale-95 ${
                      r.liked
                        ? 'bg-manuel-orange text-white ring-manuel-orange'
                        : 'bg-white text-manuel-navy ring-card-line'
                    }`}
                  >
                    <ThumbsUp
                      className={`h-3 w-3 ${r.liked ? 'text-white' : 'text-manuel-orange'}`}
                      strokeWidth={2.4}
                      fill={r.liked ? 'currentColor' : 'none'}
                      aria-hidden
                    />
                    {r.usefulCount}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <TipComposer tenant={tenant} onAdd={onAddTip} />
        </section>
      )}
    </div>
  );
}

function TipComposer({ tenant, onAdd }: { tenant: string; onAdd: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const ready = text.trim().length > 0;

  if (!open) {
    return (
      <div className="mt-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-manuel-blue ring-1 ring-manuel-blue/40"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Add a tip
        </button>
        <p className="mt-1.5 text-center text-[11px] text-manuel-slate">
          Other {tenant} technicians can add tips on this unit too.
        </p>
      </div>
    );
  }

  return (
    <form
      className="mt-2 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        onAdd(text.trim());
        setText('');
        setOpen(false);
      }}
    >
      <textarea
        autoFocus
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Tip"
        placeholder={`Short tip for ${tenant} technicians on this unit`}
        className="field-input min-h-[4rem] resize-none"
      />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setText('');
            setOpen(false);
          }}
          className="min-h-10 rounded-full text-[13px] font-medium text-manuel-navy ring-1 ring-card-line"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!ready}
          className="min-h-10 rounded-full bg-manuel-blue text-[13px] font-semibold text-white disabled:opacity-40"
        >
          Add tip
        </button>
      </div>
    </form>
  );
}

function MenuRow({
  icon: Icon,
  label,
  detail,
  badge,
}: {
  icon: typeof Wrench;
  label: string;
  detail?: string;
  badge?: string;
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-manuel-blue-light text-manuel-blue">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[15px] font-medium text-manuel-navy">
          {label}
          {badge && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              {badge}
            </span>
          )}
        </span>
        {detail && <span className="block text-[12px] text-manuel-slate">{detail}</span>}
      </span>
      <ChevronRight className="h-5 w-5 text-manuel-slate" strokeWidth={1.75} />
    </div>
  );
}