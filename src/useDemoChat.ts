import { useCallback, useState } from 'react';
import {
  addEndorsement,
  addPeerTip as addPeerTipToDataset,
  addTip as addTipToDataset,
  addUsefulVote,
  toggleRecentLike,
  toggleTipLike,
  approveEnrichment,
  bumpEngagement,
  cloneDataset,
  DELAY,
  isEnrichmentApproved,
  LOAD_STAGES,
} from './dataset';
import { applianceForQuestion, flowActionFor, matchScenario, TOP_ENTRIES } from './prompts';
import type { ChatMessage, DemoDataset, ScenarioId } from './types';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function uid() {
  return crypto.randomUUID();
}

function welcome(): ChatMessage[] {
  return [
    {
      id: uid(),
      role: 'assistant',
      at: nowTime(),
      recordId: '__intro',
    },
  ];
}

async function waitStages(
  stages: readonly string[],
  totalMs: number,
  setLabel: (label: string) => void,
) {
  const slice = Math.max(400, Math.floor(totalMs / stages.length));
  for (const stage of stages) {
    setLabel(stage);
    await wait(slice);
  }
}

export function useDemoChat() {
  const [dataset, setDataset] = useState<DemoDataset>(cloneDataset);
  const [messages, setMessages] = useState<ChatMessage[]>(welcome);
  const [busy, setBusy] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);
  const [voted, setVoted] = useState<string | null>(null);
  const [pendingCorrectionId, setPendingCorrectionId] = useState<string | null>(null);
  const [correctionReceipt, setCorrectionReceipt] = useState<'sent' | 'approved' | null>(null);
  const [preferred, setPreferred] = useState<Record<string, 'check' | 'continue' | 'tap'>>({});

  const push = useCallback((...next: ChatMessage[]) => {
    setMessages((prev) => [...prev, ...next]);
  }, []);

  const reset = useCallback(() => {
    setDataset(cloneDataset());
    setMessages(welcome());
    setBusy(false);
    setLoadingLabel(null);
    setVoted(null);
    setPendingCorrectionId(null);
    setCorrectionReceipt(null);
    setPreferred({});
  }, []);

  const openChat = useCallback(() => {
    setMessages(welcome());
    setBusy(false);
    setLoadingLabel(null);
    setPendingCorrectionId(null);
    setCorrectionReceipt(null);
  }, []);

  const reply = useCallback(
    (recordId: string, extra?: Partial<Extract<ChatMessage, { role: 'assistant' }>>) => {
      push({
        id: uid(),
        role: 'assistant',
        at: nowTime(),
        recordId,
        ...extra,
      });
    },
    [push],
  );

  const runScenario = useCallback(
    async (id: ScenarioId, data: DemoDataset) => {
      if (id === 'speed') {
        await waitStages(LOAD_STAGES.store, DELAY.store, setLoadingLabel);
        reply('rec-speed-store', { compareMs: 3210 });
        return;
      }

      if (id === 'accuracy') {
        await waitStages(LOAD_STAGES.store, DELAY.store, setLoadingLabel);
        reply('rec-accuracy');
        return;
      }

      if (id === 'enrich') {
        if (isEnrichmentApproved(data)) {
          await waitStages(LOAD_STAGES.store, DELAY.store, setLoadingLabel);
          reply('rec-enrich-approved', { compareMs: 2380 });
          return;
        }
        await waitStages(LOAD_STAGES.ai, DELAY.ai, setLoadingLabel);
        reply('rec-enrich-gap');
        return;
      }

      await waitStages(LOAD_STAGES.store, DELAY.store, setLoadingLabel);
      reply('rec-reputation');
    },
    [push, reply],
  );

  const send = useCallback(
    async (text: string, options?: { fresh?: boolean }) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;

      let data = dataset;
      const userMsg: ChatMessage = {
        id: uid(),
        role: 'user',
        text: trimmed,
        at: nowTime(),
      };

      if (options?.fresh) {
        setPendingCorrectionId(null);
        setCorrectionReceipt(null);
        setMessages([...welcome(), userMsg]);
      } else {
        setPendingCorrectionId(null);
        push(userMsg);
      }

      setBusy(true);

      const scenario = matchScenario(trimmed);
      if (!scenario) {
        await wait(DELAY.store);
        push({
          id: uid(),
          role: 'system',
          text: 'Try one of the example questions for this unit.',
        });
        setBusy(false);
        setLoadingLabel(null);
        return;
      }

      const unitId =
        applianceForQuestion(trimmed) ??
        TOP_ENTRIES.find((entry) => entry.id === scenario)?.applianceId;
      if (unitId) {
        data = bumpEngagement(data, unitId, { questions: 1, score: 1 });
        setDataset(data);
      }

      await runScenario(scenario, data);
      setBusy(false);
      setLoadingLabel(null);
    },
    [busy, dataset, push, runScenario],
  );

  const suggestEdit = useCallback((messageId: string) => {
    if (busy) return;
    setPendingCorrectionId(messageId);
    setCorrectionReceipt(null);
  }, [busy]);

  const cancelEdit = useCallback(() => {
    if (busy) return;
    setPendingCorrectionId(null);
    setCorrectionReceipt(null);
  }, [busy]);

  const submitCorrection = useCallback(async (title: string, body: string) => {
    if (busy || !pendingCorrectionId) return;
    const targetId = pendingCorrectionId;
    const target = messages.find(
      (m): m is Extract<ChatMessage, { role: 'assistant' }> =>
        m.id === targetId && m.role === 'assistant',
    );
    const fillsGap = target?.recordId === 'rec-enrich-gap';
    setBusy(true);
    setPendingCorrectionId(null);
    setCorrectionReceipt('sent');

    const text = `${title}\n${body}`;
    const correctionId = uid();
    const actionId = uid();
    push(
      {
        id: correctionId,
        role: 'user',
        text,
        at: nowTime(),
        correction: true,
      },
      {
        id: actionId,
        role: 'system',
        text: 'Submitted for approval · record tagged',
      },
    );
    setMessages((prev) =>
      prev.map((m) =>
        m.id === targetId && m.role === 'assistant' ? { ...m, pendingApproval: true } : m,
      ),
    );
    await waitStages(LOAD_STAGES.validate, DELAY.validate, setLoadingLabel);
    const applianceId = target
      ? dataset.records.find((r) => r.id === target.recordId)?.applianceId
      : undefined;
    let next = fillsGap ? approveEnrichment(dataset) : dataset;
    if (applianceId) next = bumpEngagement(next, applianceId, { score: 2 });
    setDataset(next);
    setCorrectionReceipt('approved');
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === correctionId && m.role === 'user') return { ...m, approved: true };
        if (m.id === targetId && m.role === 'assistant') {
          if (fillsGap) {
            return {
              ...m,
              recordId: 'rec-enrich-approved',
              compareMs: 2380,
              liveUpdated: true,
              pendingApproval: false,
            };
          }
          return { ...m, pendingApproval: false };
        }
        if (m.id === actionId && m.role === 'system') {
          return {
            ...m,
            success: true,
            text: fillsGap
              ? 'Correction approved · company record updated'
              : 'Edit submitted for approval',
          };
        }
        return m;
      }),
    );
    setBusy(false);
    setLoadingLabel(null);
  }, [busy, dataset, messages, pendingCorrectionId, push]);

  const voteUseful = useCallback(
    (recordId: string) => {
      if (voted === recordId) return;
      setDataset((d) => addUsefulVote(d, recordId));
      setVoted(recordId);
    },
    [voted],
  );

  const addTip = useCallback((applianceId: string, text: string, technician?: string) => {
    setDataset((d) => addTipToDataset(d, applianceId, text, technician));
  }, []);

  const addPeerTip = useCallback((applianceId: string) => {
    setDataset((d) => addPeerTipToDataset(d, applianceId));
  }, []);

  const likeTip = useCallback((applianceId: string, index: number) => {
    setDataset((d) => toggleTipLike(d, applianceId, index));
  }, []);

  const likeRecent = useCallback((applianceId: string, index: number) => {
    setDataset((d) => toggleRecentLike(d, applianceId, index));
  }, []);

  const preferRecord = useCallback((recordId: string) => {
    if (preferred[recordId]) return;
    setPreferred((p) => ({ ...p, [recordId]: 'tap' }));
    setDataset((d) => addEndorsement(d, recordId));
  }, [preferred]);

  const lastAssistant = [...messages]
    .reverse()
    .find((m): m is Extract<ChatMessage, { role: 'assistant' }> => m.role === 'assistant');
  const flowAction =
    busy || !lastAssistant || lastAssistant.recordId === '__intro'
      ? null
      : flowActionFor(lastAssistant.recordId);

  return {
    dataset,
    messages,
    busy,
    loadingLabel,
    voted,
    pendingCorrectionId,
    correctionReceipt,
    flowAction,
    lastAssistantId: lastAssistant?.id ?? null,
    preferred,
    send,
    reset,
    openChat,
    suggestEdit,
    cancelEdit,
    submitCorrection,
    voteUseful,
    preferRecord,
    addTip,
    addPeerTip,
    likeTip,
    likeRecent,
  };
}
