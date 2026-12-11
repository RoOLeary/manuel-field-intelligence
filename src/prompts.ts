import type { ScenarioId } from './types';

export type TopEntry = {
  id: ScenarioId;
  title: string;
  applianceId: string;
  text: string;
  plus: number;
};

export const TOP_ENTRIES: TopEntry[] = [
  {
    id: 'speed',
    title: 'What’s the factory charge?',
    applianceId: 'nt-4800-g2',
    text: 'What’s the factory charge for the NT-4800 Gen 2?',
    plus: 12,
  },
  {
    id: 'accuracy',
    title: 'Superheat at the service valve?',
    applianceId: 'nt-4800-g3',
    text: 'Superheat target for the NT-4800 Gen 3 at the service valve?',
    plus: 8,
  },
  {
    id: 'enrich',
    title: 'TXV setting on this one?',
    applianceId: 'nt-4800-g4',
    text: 'TXV setting for the NT-4800 Gen 4?',
    plus: 3,
  },
  {
    id: 'reputation',
    title: 'Anyone got a recovery tip?',
    applianceId: 'nt-4800-g3',
    text: 'Any field tips for recovering refrigerant on the NT-4800?',
    plus: 14,
  },
];

export const EXAMPLE_QUESTION = TOP_ENTRIES[0].text;

export type FlowAction = {
  kind: 'continue';
  label: string;
  question: string;
};

export function examplesFor(applianceId: string): TopEntry[] {
  return TOP_ENTRIES.filter((entry) => entry.applianceId === applianceId);
}

export function applianceForQuestion(question: string): string | undefined {
  return TOP_ENTRIES.find((entry) => entry.text === question)?.applianceId;
}

const CONTINUE_TO: Record<string, number> = {
  'rec-speed-ai': 1,
  'rec-speed-store': 1,
  'rec-accuracy': 2,
  'rec-enrich-gap': 3,
  'rec-enrich-approved': 3,
  'rec-reputation': 0,
};

export function flowActionFor(recordId: string): FlowAction | null {
  const index = CONTINUE_TO[recordId];
  if (index == null) return null;
  const entry = TOP_ENTRIES[index];
  return {
    kind: 'continue',
    label: `Continue · ${entry.title}`,
    question: entry.text,
  };
}

export function matchScenario(text: string): ScenarioId | null {
  const q = text.toLowerCase();
  if (q.includes('factory charge')) return 'speed';
  if (q.includes('superheat')) return 'accuracy';
  if (q.includes('txv') || q.includes('exv') || q.includes('gen 4')) return 'enrich';
  if (q.includes('recover') || q.includes('field tip')) return 'reputation';
  return null;
}
