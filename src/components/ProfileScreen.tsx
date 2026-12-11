import {
  Award,
  BadgeCheck,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Lightbulb,
  LogOut,
  MessageSquareText,
  Settings,
  UserRound,
  UserRoundPen,
} from 'lucide-react';
import { useState } from 'react';
import type { Contributor, RecognitionTone } from '../types';

const TONE: Record<RecognitionTone, string> = {
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-100',
  warn: 'bg-amber-50 text-amber-900 ring-amber-100',
  neutral: 'bg-white text-manuel-navy ring-card-line',
};

function PersonAvatar({
  person,
  size = 'lg',
}: {
  person: Contributor;
  size?: 'md' | 'lg';
}) {
  const dim = size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';
  if (person.avatarSrc) {
    return (
      <img
        src={person.avatarSrc}
        alt={person.name}
        width={size === 'lg' ? 64 : 44}
        height={size === 'lg' ? 64 : 44}
        className={`${dim} shrink-0 rounded-full object-cover ring-2 ring-white`}
      />
    );
  }
  return (
    <span
      className={`flex ${dim} shrink-0 items-center justify-center rounded-full bg-manuel-blue-light text-manuel-blue ring-2 ring-white`}
    >
      <UserRound className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} strokeWidth={1.75} />
    </span>
  );
}

function Row({
  icon: Icon,
  title,
  subtitle,
  destructive,
  onClick,
}: {
  icon: typeof Settings;
  title: string;
  subtitle?: string;
  destructive?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-manuel-tint"
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${destructive ? 'text-manuel-orange-dark' : 'text-manuel-navy'}`}
        strokeWidth={1.75}
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] font-medium ${
            destructive ? 'text-manuel-orange-dark' : 'text-manuel-navy'
          }`}
        >
          {title}
        </span>
        {subtitle && <span className="block text-[12px] text-manuel-slate">{subtitle}</span>}
      </span>
      {!destructive && <ChevronRight className="h-5 w-5 shrink-0 text-manuel-slate" strokeWidth={1.75} />}
    </button>
  );
}

export function ProfileScreen({
  person,
  isSelf,
  tips,
  goatUnits,
  onBack,
}: {
  person: Contributor;
  isSelf: boolean;
  tips: number;
  goatUnits: { applianceId: string; label: string; reason: string; tipCount: number }[];
  onBack: () => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const soon = (label: string) => () => setNotice(`${label} · coming in a future release`);
  const accepted = person.acceptedTitles ?? [];
  const stats = [
    { label: 'Answers', value: String(person.answersGiven ?? person.validatedContributions) },
    { label: 'Tips', value: String(tips) },
    { label: 'Appliances', value: String(person.appliancesServed ?? goatUnits.length) },
  ];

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
          <p className="truncate text-[12px] text-manuel-slate">
            {isSelf ? 'Your account' : 'Colleague'}
          </p>
          <p className="truncate text-[16px] font-semibold leading-tight text-manuel-navy">Profile</p>
        </div>
        {isSelf && (
          <button
            type="button"
            onClick={soon('Settings')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-manuel-navy ring-1 ring-card-line"
            aria-label="Settings"
          >
            <Settings className="h-5 w-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {notice && (
        <p className="rounded-2xl bg-white px-3 py-2 text-center text-[12px] text-manuel-slate ring-1 ring-card-line">
          {notice}
        </p>
      )}

      <section className="app-card space-y-3 px-4 py-4">
        <div className="flex items-center gap-3">
          <PersonAvatar person={person} />
          <div className="min-w-0 flex-1">
            <p className="text-[20px] font-semibold leading-tight text-manuel-navy">{person.name}</p>
            <p className="mt-0.5 text-[13px] text-manuel-slate">
              {person.role ?? 'Field technician'}
              {person.team ? ` · ${person.team}` : ''}
            </p>
          </div>
        </div>
        {person.recognitions && person.recognitions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {person.recognitions.map((r) => (
              <span
                key={r.label}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${TONE[r.tone]}`}
              >
                {r.tone === 'success' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                )}
                {r.label}
              </span>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 border-t border-card-line pt-3">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`text-center ${i > 0 ? 'border-l border-card-line' : ''}`}
            >
              <p className="text-[18px] font-semibold text-manuel-navy">{s.value}</p>
              <p className="text-[11px] text-manuel-slate">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {person.specialties && person.specialties.length > 0 && (
        <section>
          <p className="mb-2 px-1 text-[12px] font-medium text-manuel-slate">Expertise</p>
          <div className="app-card flex flex-wrap gap-1.5 px-4 py-3">
            {person.specialties.map((item) => (
              <span
                key={item}
                className="rounded-full bg-manuel-tint px-2.5 py-1 text-[12px] font-medium text-manuel-navy ring-1 ring-card-line"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      )}

      {goatUnits.length > 0 && (
        <section>
          <p className="mb-2 px-1 text-[12px] font-medium text-manuel-slate">Go To</p>
          <div className="app-card divide-y divide-card-line overflow-hidden">
            {goatUnits.map((unit) => (
              <div key={unit.applianceId} className="flex items-start gap-3 px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-manuel-blue-light text-manuel-blue">
                  <Award className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-medium text-manuel-navy">
                    {unit.label}
                    <BadgeCheck className="h-3.5 w-3.5 text-manuel-blue" strokeWidth={2.5} />
                  </span>
                  <span className="mt-0.5 block text-[12px] text-manuel-slate">{unit.reason}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-manuel-slate">
                  <Lightbulb className="h-3 w-3 text-manuel-blue" strokeWidth={2} />
                  {unit.tipCount}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {accepted.length > 0 && (
        <section>
          <p className="mb-2 px-1 text-[12px] font-medium text-manuel-slate">
            Accepted suggestions · {person.acceptedSuggestions ?? accepted.length}
          </p>
          <div className="app-card divide-y divide-card-line overflow-hidden">
            {accepted.map((title) => (
              <div key={title} className="flex items-start gap-3 px-4 py-3">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-manuel-blue" strokeWidth={2.5} />
                <p className="text-[14px] leading-snug text-manuel-navy">{title}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {isSelf && (
        <>
          <section>
            <p className="mb-2 px-1 text-[12px] font-medium text-manuel-slate">Your activity</p>
            <div className="app-card divide-y divide-card-line overflow-hidden">
              <Row
                icon={MessageSquareText}
                title="My contributions"
                subtitle="Answers, tips and edits"
                onClick={soon('My contributions')}
              />
              <Row
                icon={Bookmark}
                title="Saved answers"
                subtitle="14 saved"
                onClick={soon('Saved answers')}
              />
              <Row
                icon={Award}
                title="Certifications"
                subtitle="3 active · 1 expiring soon"
                onClick={soon('Certifications')}
              />
            </div>
          </section>
          <section>
            <p className="mb-2 px-1 text-[12px] font-medium text-manuel-slate">Account</p>
            <div className="app-card divide-y divide-card-line overflow-hidden">
              <Row icon={UserRoundPen} title="Edit profile" onClick={soon('Edit profile')} />
              <Row icon={Settings} title="Settings" onClick={soon('Settings')} />
              <Row icon={CircleHelp} title="Help & feedback" onClick={soon('Help & feedback')} />
            </div>
          </section>
          <div className="app-card overflow-hidden">
            <Row icon={LogOut} title="Sign out" destructive onClick={soon('Sign out')} />
          </div>
        </>
      )}

      {person.memberSince && (
        <p className="pb-2 text-center text-[12px] text-manuel-slate">
          Member since {person.memberSince}
        </p>
      )}
    </div>
  );
}
