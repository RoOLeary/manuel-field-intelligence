export type RetrievalPath = 'ai' | 'datastore';
export type ValidationState = 'validated' | 'unverified' | 'gap';
export type ScenarioId = 'speed' | 'accuracy' | 'enrich' | 'reputation';
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type Appliance = {
  id: string;
  family: string;
  model: string;
  generation: string;
  years: string;
  sku: string;
  refrigerant: string;
};

export type SourceRef = {
  id: string;
  title: string;
  section: string;
};

export type RecognitionTone = 'success' | 'warn' | 'neutral';

export type Contributor = {
  id: string;
  name: string;
  /** Alternate names used on tips / recent asks. */
  aliases?: string[];
  role?: string;
  team?: string;
  memberSince?: string;
  validatedContributions: number;
  /** Field tips shared on units (historical, simulated). */
  tipsGiven?: number;
  /** Answers recognised for a model (historical, simulated). */
  endorsementsGiven?: number;
  answersGiven?: number;
  appliancesServed?: number;
  acceptedSuggestions?: number;
  specialties?: string[];
  recognitions?: { label: string; tone: RecognitionTone }[];
  /** Independently validated edits attributed to this technician. */
  acceptedTitles?: string[];
  /** Optional profile image under `public/`. */
  avatarSrc?: string;
};

export type TechnicalRecord = {
  id: string;
  scenario: ScenarioId;
  path: RetrievalPath;
  displayedMs: number;
  applianceId: string;
  validation: ValidationState;
  incomplete: boolean;
  sourceId: string;
  contributorId: string | null;
  weeklyTop: boolean;
  confidence: ConfidenceLevel;
  body: string;
  active?: boolean;
};

export type TopQuestion = {
  text: string;
  askCount: number;
  scenario: ScenarioId;
};

export type RecentQuestion = {
  text: string;
  technician: string;
  relativeTime: string;
  /** Peer “useful” marks on this ask (simulated). */
  usefulCount: number;
  /** Marked useful by you during this demo session. */
  liked?: boolean;
};

/** Unit-level field tip from a technician; stored in add order, ranked by useful marks. */
export type FieldTip = {
  text: string;
  technician: string;
  relativeTime: string;
  usefulCount: number;
  /** Added by you during this demo session. */
  mine?: boolean;
  /** Marked useful by you during this demo session. */
  liked?: boolean;
};

export type EngagementSnapshot = {
  /** 0–100 composite for this unit in the tenant (simulated). */
  score: number;
  questionsThisWeek: number;
  usefulMarks: number;
  endorsements: number;
};

/** Tenant’s go-to expert for this unit / generation (UI: “Go To”). */
export type GoToPerson = {
  contributorId: string;
  reason: string;
  /** Tips this go-to technician has shared on this unit (simulated). */
  tipCount: number;
  /** Opens chat with a relevant prompt when tapped. */
  suggestedQuestion: string;
};

export type ApplianceInsights = {
  applianceId: string;
  engagement: EngagementSnapshot;
  goToPerson: GoToPerson;
  topQuestions: TopQuestion[];
  recentQuestions: RecentQuestion[];
  tips: FieldTip[];
};

export type DemoDataset = {
  tenant: string;
  /** Logged-in technician for contribution stats (simulated). */
  currentUserId: string;
  disclaimer: string;
  appliances: Appliance[];
  sources: SourceRef[];
  contributors: Contributor[];
  votes: { recordId: string; usefulCount: number; endorseCount?: number }[];
  records: TechnicalRecord[];
  correction: { title: string; body: string };
  applianceInsights: ApplianceInsights[];
};

export type ChatMessage =
  | {
      id: string;
      role: 'user';
      text: string;
      at: string;
      correction?: boolean;
      approved?: boolean;
    }
  | { id: string; role: 'system'; text: string; success?: boolean }
  | {
      id: string;
      role: 'assistant';
      at: string;
      recordId: string;
      compareMs?: number;
      liveUpdated?: boolean;
      pendingApproval?: boolean;
    };
