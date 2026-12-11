import { ArrowRight, BadgeCheck, Check, Loader2, Medal, Pencil, Tag, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import type { FlowAction } from '../prompts';
import {
  endorsementCount,
  equipmentLabel,
  findRecord,
  usefulCount,
} from '../dataset';
import type { ChatMessage, DemoDataset, TechnicalRecord } from '../types';
import { ConfidenceMeter } from './ConfidenceMeter';
import { ManuelAvatar } from './ManuelAvatar';

function pathLabel(record: TechnicalRecord) {
  if (record.path === 'datastore') {
    return {
      title: `Company record · ${record.displayedMs} ms`,
      detail:
        'Direct lookup of the approved record for this unit — the source of truth. Extraction from documentation is slower and unverified.',
    };
  }
  return {
    title: `Extraction · ${record.displayedMs} ms`,
    detail: 'Background extraction from documentation. Check for updates to re-rank against company records.',
  };
}

function ValidationPill({ record }: { record: TechnicalRecord }) {
  if (record.validation === 'gap') return null;
  const validated = record.validation === 'validated';
  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${
        validated ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${validated ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {validated ? 'Validated' : 'Unverified'}
    </p>
  );
}

export function IntroBubble({ appliance }: { appliance: string }) {
  return (
    <div className="app-card flex items-center gap-3 px-4 py-4 !ring-manuel-blue/40">
      <ManuelAvatar size="lg" className="shrink-0" />
      <div className="min-w-0 space-y-1.5">
        <p className="text-[15px] font-semibold text-manuel-blue">Ask what you want to know</p>
        <p className="text-sm leading-snug text-manuel-navy">
          About the {appliance}. Company records first. You can suggest an edit, endorse an
          answer, or continue to the next question.
        </p>
        <p className="text-[11px] text-slate-400">POC · synthetic data · simulated times. No live AI.</p>
      </div>
    </div>
  );
}

export function AssistantBubble({
  message,
  dataset,
  showCorrection,
  correctionPending,
  correctionReceipt,
  voted,
  preferred,
  fieldIntelOn,
  isLatest,
  flowAction,
  onCorrect,
  onSuggestEdit,
  onCancelEdit,
  onVote,
  onPrefer,
  onFlow,
}: {
  message: Extract<ChatMessage, { role: 'assistant' }>;
  dataset: DemoDataset;
  showCorrection: boolean;
  correctionPending: boolean;
  correctionReceipt: 'sent' | 'approved' | null;
  voted: string | null;
  preferred: boolean;
  fieldIntelOn: boolean;
  isLatest: boolean;
  flowAction: FlowAction | null;
  onCorrect: (title: string, body: string) => void;
  onSuggestEdit: () => void;
  onCancelEdit: () => void;
  onVote: (recordId: string) => void;
  onPrefer: (recordId: string) => void;
  onFlow: (question: string) => void;
}) {
  const record = findRecord(dataset, message.recordId);
  if (!record) return null;

  const appliance = dataset.appliances.find((a) => a.id === record.applianceId);
  const source = dataset.sources.find((s) => s.id === record.sourceId);
  const contributor = record.contributorId
    ? dataset.contributors.find((c) => c.id === record.contributorId)
    : undefined;
  const speed = pathLabel(record);
  const votes = usefulCount(dataset, record.id);
  const endorsements = endorsementCount(dataset, record.id);
  const recognized = (contributor?.validatedContributions ?? 0) >= 6;
  const suggestedEdit = record.incomplete
    ? dataset.correction
    : {
        title: `Edit for ${appliance?.generation ?? 'this unit'}`,
        body: record.body,
      };
  const showActions = isLatest && !showCorrection && !correctionPending;

  return (
    <div className="min-w-0 space-y-2">
        <div className="wa-answer-card">
          <div className="flex items-start justify-between gap-3 px-4 pb-1 pt-3.5">
            <ConfidenceMeter level={record.confidence} />
            <p className="shrink-0 pt-0.5 text-right text-[11px] font-medium text-manuel-slate">
              {speed.title}
            </p>
          </div>
          <div className="space-y-2.5 px-4 pb-3.5 pt-1">
            <p className="text-[11px] leading-snug text-manuel-slate">{speed.detail}</p>
            {message.liveUpdated && (
              <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Updated just now · company record
              </p>
            )}
            {message.compareMs != null && (
              <p className="text-[11px] font-medium text-emerald-700">
                {message.liveUpdated
                  ? 'Re-ranked against company records · '
                  : 'Approved record · '}
                about {message.compareMs - record.displayedMs} ms faster than extraction
                (simulated).
              </p>
            )}
            {appliance && (
              <p className="text-[15px] font-semibold text-manuel-navy">
                {equipmentLabel(dataset, appliance.id)}
              </p>
            )}
            <p className="text-[15px] leading-relaxed text-manuel-navy">{record.body}</p>
            {record.incomplete && (
              <p className="rounded-xl bg-amber-50 px-2.5 py-2 text-xs text-amber-900">
                Incomplete for this generation. Suggest a correction to enrich the dataset.
              </p>
            )}
            {message.pendingApproval && (
              <p className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                <Tag className="h-3 w-3" strokeWidth={2.5} aria-hidden />
                Tagged · pending approval
              </p>
            )}
            <ValidationPill record={record} />
            {source && (
              <p className="border-l-2 border-card-line pl-2 text-[12px] text-manuel-slate">
                Source · {source.title}
                {source.section ? ` · ${source.section}` : ''}
              </p>
            )}
            {preferred && (
              <p className="inline-flex items-center gap-1 text-[11px] font-medium text-manuel-blue">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                Endorsed for this model
              </p>
            )}
            {fieldIntelOn && contributor && (
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-manuel-navy">
                <span className="text-manuel-slate">Colleague tip</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  {contributor.name}
                  {recognized && (
                    <span
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-manuel-blue text-white"
                      title="Recognised contributor — six independently validated contributions"
                      aria-label="Recognised contributor"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </span>
                {record.weeklyTop && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900"
                    title="This week’s highest-voted validated contribution"
                  >
                    <Medal className="h-3 w-3" aria-hidden />
                    Week’s top
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-manuel-slate">
                  <ThumbsUp
                    className="h-3 w-3"
                    strokeWidth={2.25}
                    fill={voted === record.id ? 'currentColor' : 'none'}
                    aria-hidden
                  />
                  {votes}
                </span>
              </div>
            )}
            <p className="text-right text-[10px] text-slate-400">{message.at}</p>
          </div>
        </div>

        {fieldIntelOn && contributor && (
          <div className="flex items-center gap-2 px-1">
            <button
              type="button"
              aria-pressed={voted === record.id}
              onClick={() => onVote(record.id)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                voted === record.id
                  ? 'border-manuel-orange bg-manuel-orange text-white shadow-sm'
                  : 'border-slate-200 bg-white text-manuel-navy hover:border-manuel-orange/50'
              }`}
            >
              <ThumbsUp
                className={`h-3.5 w-3.5 ${voted === record.id ? 'text-white' : 'text-manuel-orange'}`}
                fill={voted === record.id ? 'currentColor' : 'none'}
                strokeWidth={2.25}
              />
              Useful
              <span className={`tabular-nums ${voted === record.id ? 'text-white' : 'text-slate-500'}`}>
                {votes}
              </span>
            </button>
            <span className="text-[11px] text-slate-500">Votes reflect usefulness, not accuracy.</span>
          </div>
        )}

        {showCorrection && record.incomplete && (
          <CannedCorrection
            suggested={suggestedEdit}
            pending={correctionPending}
            onSend={onCorrect}
            onCancel={onCancelEdit}
          />
        )}
        {showCorrection && !record.incomplete && (
          <CorrectionForm
            suggested={suggestedEdit}
            pending={correctionPending}
            onSend={onCorrect}
            onCancel={onCancelEdit}
          />
        )}
        {showActions && (
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onSuggestEdit}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-manuel-navy ring-1 ring-card-line"
              >
                <Pencil className="h-4 w-4 text-manuel-blue" strokeWidth={2.5} />
                Suggest an edit
              </button>
              <button
                type="button"
                aria-pressed={preferred}
                disabled={preferred}
                onClick={() => onPrefer(record.id)}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold ring-1 ${
                  preferred
                    ? 'bg-manuel-blue-light text-manuel-blue ring-manuel-blue/30'
                    : 'bg-white text-manuel-navy ring-card-line'
                }`}
              >
                <BadgeCheck className="h-4 w-4 text-manuel-blue" strokeWidth={2.5} />
                {preferred ? 'Endorsed' : 'Endorse'}
                <span className="tabular-nums text-slate-500">{endorsements}</span>
              </button>
            </div>
            {flowAction && (
              <button
                type="button"
                onClick={() => onFlow(flowAction.question)}
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-manuel-orange px-3 text-sm font-semibold text-white hover:bg-manuel-orange-dark"
              >
                {flowAction.label}
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </button>
            )}
          </div>
        )}
        {!showCorrection && record.incomplete && correctionReceipt && (
          <p
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              correctionReceipt === 'approved'
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-manuel-tint text-manuel-navy'
            }`}
          >
            <span
              className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${
                correctionReceipt === 'approved' ? 'bg-emerald-500 text-white' : 'bg-manuel-blue text-white'
              }`}
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden />
            </span>
            {correctionReceipt === 'approved' ? 'Correction approved' : 'Correction sent'}
          </p>
        )}
    </div>
  );
}

function CannedCorrection({
  suggested,
  pending,
  onSend,
  onCancel,
}: {
  suggested: { title: string; body: string };
  pending: boolean;
  onSend: (title: string, body: string) => void;
  onCancel: () => void;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <button
          type="button"
          disabled={pending}
          onClick={() => onSend(suggested.title, suggested.body)}
          className="max-w-[90%] rounded-2xl border border-dashed border-manuel-blue/40 bg-wa-out px-3.5 py-2.5 text-left disabled:opacity-40"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Suggested reply
          </p>
          <p className="mt-0.5 text-sm font-medium text-manuel-navy">{suggested.title}</p>
          <p className="mt-0.5 text-[12px] leading-snug text-slate-600">{suggested.body}</p>
          <p className="mt-1.5 text-[11px] font-semibold text-manuel-orange">
            {pending ? 'Sending…' : 'Tap to send'}
          </p>
        </button>
      </div>
      {editing ? (
        <CorrectionForm suggested={suggested} pending={pending} onSend={onSend} onCancel={onCancel} />
      ) : (
        <div className="flex justify-center gap-4">
          <button
            type="button"
            disabled={pending}
            onClick={() => setEditing(true)}
            className="text-center text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-manuel-navy hover:underline"
          >
            Edit suggestion
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="text-center text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-manuel-navy hover:underline"
          >
            Not now
          </button>
        </div>
      )}
    </div>
  );
}

function CorrectionForm({
  suggested,
  pending,
  onSend,
  onCancel,
}: {
  suggested: { title: string; body: string };
  pending: boolean;
  onSend: (title: string, body: string) => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(suggested.title);
  const [body, setBody] = useState(suggested.body);
  const ready = title.trim().length > 0 && body.trim().length > 0;

  return (
    <div className="app-card p-3.5">
      <p className="text-xs font-medium text-manuel-navy">Suggest an edit</p>
      <p className="mt-0.5 text-[11px] text-slate-500">Proposed correction for this unit, then send for approval.</p>
      <input
        className="field-input mt-2 !rounded-xl"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={pending}
        placeholder="Short title"
        aria-label="Correction title"
      />
      <textarea
        className="field-input mt-2 min-h-[4.5rem] resize-y !rounded-xl"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={pending}
        placeholder="What should Manuel store for this generation?"
        aria-label="Correction details"
        rows={3}
      />
      <div className={`mt-2 grid gap-2 ${onCancel ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {onCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="inline-flex min-h-10 items-center justify-center rounded-full text-sm font-medium text-manuel-navy ring-1 ring-card-line disabled:opacity-40"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          disabled={pending || !ready}
          onClick={() => onSend(title.trim(), body.trim())}
          className="inline-flex min-h-10 items-center justify-center rounded-full bg-manuel-orange px-4 text-sm font-semibold text-white disabled:opacity-40"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send edit'}
        </button>
      </div>
    </div>
  );
}
