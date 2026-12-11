import seed from './data/demo.json';
import type {
  ApplianceInsights,
  Contributor,
  DemoDataset,
  FieldTip,
  TechnicalRecord,
} from './types';

export const DELAY = {
  ai: 3200,
  store: 420,
  updates: 2400,
  validate: 1600,
  beat: 400,
} as const;

export const LOAD_STAGES = {
  ai: [
    'Searching manufacturer documentation…',
    'Matching model and generation…',
    'Drafting an answer…',
  ],
  store: ['Looking up company records…'],
  updates: [
    'Scanning new service bulletins…',
    'Comparing against company records…',
    'Re-ranking for this unit…',
  ],
  validate: [
    'Independent technical check…',
    'Saving to company records…',
  ],
} as const;

export function cloneDataset(): DemoDataset {
  return structuredClone(seed) as DemoDataset;
}

export function equipmentLabel(data: DemoDataset, applianceId: string): string {
  const a = data.appliances.find((item) => item.id === applianceId);
  if (!a) return '';
  return `${a.model} · ${a.generation} · ${a.sku} · ${a.refrigerant}`;
}

export function findRecord(data: DemoDataset, id: string): TechnicalRecord | undefined {
  return data.records.find((r) => r.id === id);
}

export function isEnrichmentApproved(data: DemoDataset): boolean {
  return data.records.find((r) => r.id === 'rec-enrich-approved')?.active === true;
}

export function approveEnrichment(data: DemoDataset): DemoDataset {
  const next = structuredClone(data);
  const approved = next.records.find((r) => r.id === 'rec-enrich-approved');
  if (approved) approved.active = true;
  return next;
}

export function usefulCount(data: DemoDataset, recordId: string): number {
  return data.votes.find((v) => v.recordId === recordId)?.usefulCount ?? 0;
}

export function addUsefulVote(data: DemoDataset, recordId: string): DemoDataset {
  const next = structuredClone(data);
  const row = next.votes.find((v) => v.recordId === recordId);
  if (row) row.usefulCount += 1;
  else next.votes.push({ recordId, usefulCount: 1, endorseCount: 0 });
  const rec = next.records.find((r) => r.id === recordId);
  if (rec) bumpEngagementInPlace(next, rec.applianceId, { useful: 1, score: 1 });
  return next;
}

export function endorsementCount(data: DemoDataset, recordId: string): number {
  return data.votes.find((v) => v.recordId === recordId)?.endorseCount ?? 0;
}

export function addEndorsement(data: DemoDataset, recordId: string): DemoDataset {
  const next = structuredClone(data);
  const rec = next.records.find((r) => r.id === recordId);
  const row = next.votes.find((v) => v.recordId === recordId);
  if (row) row.endorseCount = (row.endorseCount ?? 0) + 1;
  else next.votes.push({ recordId, usefulCount: 0, endorseCount: 1 });
  const user = next.contributors.find((c) => c.id === next.currentUserId);
  if (user) user.endorsementsGiven = (user.endorsementsGiven ?? 0) + 1;
  if (rec) bumpEngagementInPlace(next, rec.applianceId, { endorsements: 1, score: 2 });
  return next;
}

function insightsRow(data: DemoDataset, applianceId: string): ApplianceInsights {
  let row = data.applianceInsights.find((r) => r.applianceId === applianceId);
  if (!row) {
    row = { ...structuredClone(EMPTY_INSIGHTS), applianceId };
    data.applianceInsights.push(row);
  }
  return row;
}

function bumpEngagementInPlace(
  data: DemoDataset,
  applianceId: string,
  delta: { questions?: number; useful?: number; endorsements?: number; score?: number },
) {
  const row = insightsRow(data, applianceId);
  if (delta.questions) row.engagement.questionsThisWeek += delta.questions;
  if (delta.useful) row.engagement.usefulMarks += delta.useful;
  if (delta.endorsements) row.engagement.endorsements += delta.endorsements;
  if (delta.score) row.engagement.score = Math.min(100, row.engagement.score + delta.score);
}

export function bumpEngagement(
  data: DemoDataset,
  applianceId: string,
  delta: { questions?: number; useful?: number; endorsements?: number; score?: number },
): DemoDataset {
  const next = structuredClone(data);
  bumpEngagementInPlace(next, applianceId, delta);
  return next;
}

const EMPTY_INSIGHTS: ApplianceInsights = {
  applianceId: '',
  engagement: { score: 0, questionsThisWeek: 0, usefulMarks: 0, endorsements: 0 },
  goToPerson: {
    contributorId: '',
    reason: '',
    tipCount: 0,
    suggestedQuestion: '',
  },
  topQuestions: [],
  recentQuestions: [],
  tips: [],
};

export function contributorById(
  data: DemoDataset,
  contributorId: string,
): Contributor | undefined {
  return data.contributors.find((c) => c.id === contributorId);
}

export function contributorByName(
  data: DemoDataset,
  name: string,
): Contributor | undefined {
  const q = name.trim().toLowerCase();
  if (!q || q === 'you') return contributorById(data, data.currentUserId);
  return data.contributors.find((c) => {
    if (c.name.toLowerCase() === q) return true;
    return c.aliases?.some((alias) => alias.toLowerCase() === q);
  });
}

export function goatUnitsFor(data: DemoDataset, contributorId: string) {
  return data.applianceInsights
    .filter((row) => row.goToPerson.contributorId === contributorId)
    .map((row) => {
      const appliance = data.appliances.find((a) => a.id === row.applianceId);
      return {
        applianceId: row.applianceId,
        label: appliance
          ? `${appliance.model} ${appliance.generation}`
          : row.applianceId,
        reason: row.goToPerson.reason,
        tipCount: row.goToPerson.tipCount,
      };
    });
}

export function insightsForAppliance(
  data: DemoDataset,
  applianceId: string,
): ApplianceInsights {
  return (
    data.applianceInsights.find((row) => row.applianceId === applianceId) ?? {
      ...EMPTY_INSIGHTS,
      applianceId,
    }
  );
}

export function addTip(
  data: DemoDataset,
  applianceId: string,
  text: string,
  technician?: string,
): DemoDataset {
  const next = structuredClone(data);
  let row = next.applianceInsights.find((r) => r.applianceId === applianceId);
  if (!row) {
    row = { ...structuredClone(EMPTY_INSIGHTS), applianceId };
    next.applianceInsights.push(row);
  }
  const mine = !technician || technician === 'You';
  const author = mine ? 'You' : technician;
  if (row.tips.some((t) => t.text === text && t.technician === author)) {
    return data;
  }
  row.tips.push({
    text,
    technician: author,
    relativeTime: 'Just now',
    usefulCount: 0,
    mine,
  });
  if (mine && row.goToPerson.contributorId === next.currentUserId) {
    row.goToPerson.tipCount += 1;
  }
  if (mine) bumpEngagementInPlace(next, applianceId, { score: 1 });
  return next;
}

/** Simulated tip from another technician on this unit (idempotent per text). */
export const PEER_TIPS: Record<string, { text: string; technician: string }> = {
  'nt-4800-g2': {
    text: 'Weigh the cylinder before you start — the approved 12.4 lb is easy to overshoot if the bottle was already warm in the van.',
    technician: 'J. Reyes',
  },
  'nt-4800-g3': {
    text: 'If recovery stalls at 12 inHg, the king valve is still cracking — close it, wait, then finish the pull. Learned that on two Gen 3s this week.',
    technician: 'Margot Ní Laoire-Vaz',
  },
  'nt-4800-g4': {
    text: 'Pilot units: SB-4800-22 lives in company records. If your EXV steps don’t match, you’re on the wrong bulletin.',
    technician: 'J. Reyes',
  },
};

export function addPeerTip(data: DemoDataset, applianceId: string): DemoDataset {
  const pending = PEER_TIPS[applianceId];
  if (!pending) return data;
  return addTip(data, applianceId, pending.text, pending.technician);
}

export function toggleRecentLike(
  data: DemoDataset,
  applianceId: string,
  index: number,
): DemoDataset {
  const next = structuredClone(data);
  const ask = next.applianceInsights.find((r) => r.applianceId === applianceId)?.recentQuestions[
    index
  ];
  if (!ask) return data;
  const liking = !ask.liked;
  ask.usefulCount += liking ? 1 : -1;
  ask.liked = liking;
  bumpEngagementInPlace(next, applianceId, { useful: liking ? 1 : -1, score: liking ? 1 : 0 });
  return next;
}

export function toggleTipLike(
  data: DemoDataset,
  applianceId: string,
  index: number,
): DemoDataset {
  const next = structuredClone(data);
  const tip = next.applianceInsights.find((r) => r.applianceId === applianceId)?.tips[index];
  if (!tip) return data;
  const liking = !tip.liked;
  tip.usefulCount += liking ? 1 : -1;
  tip.liked = liking;
  bumpEngagementInPlace(next, applianceId, { useful: liking ? 1 : -1, score: liking ? 1 : 0 });
  return next;
}

export function rankedTips(tips: FieldTip[]) {
  return tips
    .map((tip, index) => ({ tip, index }))
    .sort((a, b) => b.tip.usefulCount - a.tip.usefulCount);
}

export function sessionTipsGiven(data: DemoDataset): number {
  return data.applianceInsights.reduce(
    (sum, row) => sum + row.tips.filter((t) => t.mine).length,
    0,
  );
}

export function tipsByTechnician(tips: FieldTip[], name: string): number {
  return tips.filter((t) => t.technician === name).length;
}

export function userContributionTotals(data: DemoDataset): {
  tips: number;
  endorsements: number;
} {
  const user = contributorById(data, data.currentUserId);
  return {
    tips: (user?.tipsGiven ?? 0) + sessionTipsGiven(data),
    endorsements: user?.endorsementsGiven ?? 0,
  };
}

export function companyRecordSummary(data: DemoDataset, applianceId: string) {
  const records = data.records.filter((r) => r.applianceId === applianceId);
  const validated = records.filter(
    (r) => r.path === 'datastore' && r.validation === 'validated' && r.active !== false,
  ).length;
  const gaps =
    records.some((r) => r.validation === 'gap') && !isEnrichmentApproved(data) ? 1 : 0;
  const updated = applianceId === 'nt-4800-g4' && isEnrichmentApproved(data);
  return { validated, gaps, updated };
}
