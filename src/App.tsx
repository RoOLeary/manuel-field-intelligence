import { Check, CheckCheck, ChevronRight, Medal, Mic, Send, Sparkles, ThumbsUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { ApplianceScreen } from './components/ApplianceScreen';
import { AssistantBubble, IntroBubble } from './components/AssistantBubble';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { LoadingBubble } from './components/LoadingBubble';
import { PhoneFrame } from './components/PhoneFrame';
import { ProfileScreen } from './components/ProfileScreen';
import { QrScanner } from './components/QrScanner';
import {
  companyRecordSummary,
  contributorById,
  contributorByName,
  goatUnitsFor,
  insightsForAppliance,
  usefulCount,
  userContributionTotals,
} from './dataset';
import { applianceForQuestion, examplesFor } from './prompts';
import { useDemoChat } from './useDemoChat';

type Screen = 'home' | 'appliance' | 'chat' | 'profile';
type TabScreen = 'home' | 'appliance' | 'profile';

const SCANNED_APPLIANCE = 'nt-4800-g3';

export default function App() {
  const {
    dataset,
    messages,
    busy,
    loadingLabel,
    voted,
    pendingCorrectionId,
    correctionReceipt,
    flowAction,
    lastAssistantId,
    send,
    reset,
    openChat,
    suggestEdit,
    cancelEdit,
    submitCorrection,
    voteUseful,
    preferred,
    preferRecord,
    addTip,
    addPeerTip,
    likeTip,
    likeRecent,
  } = useDemoChat();

  const [draft, setDraft] = useState('');
  const [phone, setPhone] = useState(true);
  const [screen, setScreen] = useState<Screen>('home');
  const [applianceId, setApplianceId] = useState(dataset.appliances[0].id);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [fieldIntelOn, setFieldIntelOn] = useState(false);
  const [profileId, setProfileId] = useState(dataset.currentUserId);
  const [profileReturn, setProfileReturn] = useState<TabScreen>('home');
  const scrollRef = useRef<HTMLDivElement>(null);

  const appliance =
    dataset.appliances.find((a) => a.id === applianceId) ?? dataset.appliances[0];
  const brand = appliance.family.split(' ')[0];
  const applianceName = `${appliance.family} ${appliance.generation}`;
  const examples = examplesFor(appliance.id);
  const applianceInsights = insightsForAppliance(dataset, applianceId);
  const chatStarted = messages.some((m) => m.role === 'user');
  const contribution = userContributionTotals(dataset);
  const profilePerson =
    contributorById(dataset, profileId) ?? contributorById(dataset, dataset.currentUserId);
  const navActive = screen === 'profile' && profileId === dataset.currentUserId ? 'profile' : 'home';

  const openAppliance = (id: string) => {
    setApplianceId(id);
    setScreen('appliance');
  };

  const enterChat = () => {
    openChat();
    setDraft('');
    setScreen('chat');
  };

  const askFromAppliance = (question: string) => {
    const next = applianceForQuestion(question);
    if (next && next !== applianceId) setApplianceId(next);
    openChat();
    setDraft('');
    setScreen('chat');
    void send(question, next && next !== applianceId ? { fresh: true } : undefined);
  };

  const continueTo = (question: string) => {
    const next = applianceForQuestion(question);
    if (next && next !== applianceId) {
      setApplianceId(next);
      void send(question, { fresh: true });
    } else {
      void send(question);
    }
  };

  const openProfile = (idOrName: string) => {
    const person =
      contributorById(dataset, idOrName) ?? contributorByName(dataset, idOrName);
    if (!person) return;
    setProfileReturn(screen === 'chat' || screen === 'profile' ? profileReturn : screen);
    setProfileId(person.id);
    setScreen('profile');
  };

  const openOwnProfile = () => {
    setProfileReturn(screen === 'profile' ? profileReturn : screen === 'chat' ? 'home' : screen);
    setProfileId(dataset.currentUserId);
    setScreen('profile');
  };

  const leaveProfile = () => {
    setScreen(profileReturn);
  };

  const handleReset = () => {
    setDraft('');
    setScannerOpen(false);
    setFieldIntelOn(false);
    setProfileId(dataset.currentUserId);
    setProfileReturn('home');
    reset();
    setScreen('home');
  };

  const toggleFieldIntel = () => {
    setFieldIntelOn((on) => {
      const next = !on;
      if (next) addPeerTip(applianceId);
      return next;
    });
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, busy, loadingLabel]);


  const chat = (
    <>
      <AppHeader
        brand={brand}
        model={`${appliance.model} ${appliance.generation}`}
        onBack={() => setScreen('appliance')}
        onReset={handleReset}
      />
      <div className="chat-screen">
        <div ref={scrollRef} className="chat-messages-pane">
          {messages.map((m) => {
            if (m.role === 'user') {
              return (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[85%] wa-bubble-out">
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                      {m.at}
                      {m.correction && m.approved ? (
                        <CheckCheck
                          className="h-3.5 w-3.5 text-[#53bdeb]"
                          strokeWidth={2.5}
                          aria-label="Correction approved"
                        />
                      ) : (
                        <Check
                          className="h-3.5 w-3.5 text-slate-400"
                          strokeWidth={2.5}
                          aria-label={m.correction ? 'Correction sent' : 'Sent'}
                        />
                      )}
                    </p>
                  </div>
                </div>
              );
            }
            if (m.role === 'system') {
              return (
                <p
                  key={m.id}
                  className={`mx-auto flex max-w-[95%] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-center text-[11px] ring-1 ${
                    m.success
                      ? 'bg-emerald-50 font-medium text-emerald-800 ring-emerald-100'
                      : 'bg-white text-manuel-slate ring-card-line'
                  }`}
                >
                  {m.success && (
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden />
                    </span>
                  )}
                  {m.text}
                </p>
              );
            }
            if (m.recordId === '__intro') {
              return <IntroBubble key={m.id} appliance={applianceName} />;
            }
            return (
              <AssistantBubble
                key={m.id}
                message={m}
                dataset={dataset}
                showCorrection={m.id === pendingCorrectionId}
                correctionPending={busy}
                correctionReceipt={correctionReceipt}
                voted={voted}
                preferred={Boolean(preferred[m.recordId])}
                fieldIntelOn={fieldIntelOn}
                isLatest={m.id === lastAssistantId}
                flowAction={m.id === lastAssistantId ? flowAction : null}
                onCorrect={(title, body) => void submitCorrection(title, body)}
                onSuggestEdit={() => suggestEdit(m.id)}
                onCancelEdit={cancelEdit}
                onVote={voteUseful}
                onPrefer={(id) => preferRecord(id)}
                onFlow={(question) => continueTo(question)}
              />
            );
          })}

          {!chatStarted && examples.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[13px] text-manuel-slate">For example</p>
              {examples.map((entry) => {
                const plus =
                  entry.id === 'reputation' ? usefulCount(dataset, 'rec-reputation') : entry.plus;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    disabled={busy}
                    onClick={() => void send(entry.text)}
                    className="app-card flex w-full items-center gap-3 !rounded-2xl px-4 py-3.5 text-left disabled:opacity-40"
                  >
                    {fieldIntelOn && entry.id === 'reputation' ? (
                      <Medal className="h-5 w-5 shrink-0 text-amber-600" strokeWidth={1.75} aria-hidden />
                    ) : (
                      <Sparkles className="h-5 w-5 shrink-0 text-manuel-navy" strokeWidth={1.75} aria-hidden />
                    )}
                    <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug text-manuel-navy">
                      {entry.title}
                    </span>
                    {fieldIntelOn && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-slate-500">
                        <ThumbsUp className="h-3 w-3 text-manuel-orange" strokeWidth={2.4} aria-hidden />+
                        {plus}
                      </span>
                    )}
                    <ChevronRight className="h-5 w-5 shrink-0 text-manuel-navy" strokeWidth={1.75} />
                  </button>
                );
              })}
            </div>
          )}

          {busy && loadingLabel && <LoadingBubble label={loadingLabel} />}
        </div>

        <form
          className="shrink-0 bg-surface px-4 pb-2 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            void send(text);
            setDraft('');
          }}
        >
          <div className="app-card flex min-h-14 min-w-0 flex-1 items-center gap-1.5 !rounded-2xl py-1.5 pr-1.5 pl-3.5">
            <Sparkles className="h-5 w-5 shrink-0 text-manuel-slate" strokeWidth={1.75} aria-hidden />
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={busy}
              aria-label="Message"
              placeholder="Ask your question"
              className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-manuel-navy outline-none placeholder:text-manuel-slate"
            />
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-manuel-blue-light text-manuel-blue transition-colors duration-75 active:scale-90 active:bg-manuel-orange active:text-white"
              aria-label="Voice input"
            >
              <Mic className="h-4.5 w-4.5" strokeWidth={2} />
            </button>
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="flex h-10 w-9 shrink-0 items-center justify-center text-manuel-blue disabled:text-slate-300"
              aria-label="Send"
            >
              <Send className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </form>
      </div>
    </>
  );

  return (
    <PhoneFrame phone={phone} onToggle={() => setPhone((v) => !v)}>
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-surface">
        {screen === 'chat' ? (
          chat
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="app-scroll-pane">
              {screen === 'home' ? (
                <HomeScreen
                  appliances={dataset.appliances}
                  fieldIntelOn={fieldIntelOn}
                  tipsGiven={contribution.tips}
                  endorsementsGiven={contribution.endorsements}
                  onScan={() => setScannerOpen(true)}
                  onOpenAppliance={openAppliance}
                />
              ) : screen === 'profile' && profilePerson ? (
                <ProfileScreen
                  person={profilePerson}
                  isSelf={profilePerson.id === dataset.currentUserId}
                  tips={
                    profilePerson.id === dataset.currentUserId
                      ? contribution.tips
                      : (profilePerson.tipsGiven ?? 0)
                  }
                  goatUnits={goatUnitsFor(dataset, profilePerson.id)}
                  onBack={leaveProfile}
                />
              ) : (
                <ApplianceScreen
                  appliance={appliance}
                  tenant={dataset.tenant}
                  records={companyRecordSummary(dataset, appliance.id)}
                  insights={applianceInsights}
                  goToContributor={contributorById(
                    dataset,
                    applianceInsights.goToPerson.contributorId,
                  )}
                  onBack={() => setScreen('home')}
                  onAsk={enterChat}
                  onAskQuestion={askFromAppliance}
                  fieldIntelOn={fieldIntelOn}
                  onToggleFieldIntel={toggleFieldIntel}
                  onAddTip={(text) => addTip(appliance.id, text)}
                  onLikeTip={(index) => likeTip(appliance.id, index)}
                  onLikeRecent={(index) => likeRecent(appliance.id, index)}
                  onOpenProfile={openProfile}
                />
              )}
            </div>
            <BottomNav
              active={navActive}
              onHome={() => setScreen('home')}
              onProfile={openOwnProfile}
            />
          </div>
        )}
        {scannerOpen && (
          <QrScanner
            onClose={() => setScannerOpen(false)}
            onScan={() => {
              setScannerOpen(false);
              openAppliance(SCANNED_APPLIANCE);
            }}
          />
        )}
      </div>
    </PhoneFrame>
  );
}
