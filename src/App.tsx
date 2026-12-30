import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { INITIAL_APP_DATA } from './data/initialData';
import {
  auth,
  loadUserCloudData,
  saveUserProfile,
  saveUserSection,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import { getTodayKey, makeId } from './lib/format';
import type { AppData, CimiwProposedAction, NavSection, ThemeId } from './types/app';
import { WelcomeFlow } from './components/WelcomeFlow';
import { ThemeShell } from './components/ThemeShell';
import { BloomTodayModal } from './components/BloomTodayModal';
import { CimiwChat } from './components/CimiwChat';
import { DashboardView } from './components/views/DashboardView';
import { DreamboardView } from './components/views/DreamboardView';
import { CalendarView } from './components/views/CalendarView';
import { ManifestationView } from './components/views/ManifestationView';
import { GoalsView } from './components/views/GoalsView';
import { TodosView } from './components/views/TodosView';
import { FinanceView } from './components/views/FinanceView';
import { WellnessView } from './components/views/WellnessView';
import { SettingsView } from './components/views/SettingsView';

const STORAGE_KEY = 'design_your_2027_data_v1';
const LAST_BLOOM_PROMPT_KEY = 'design_your_2027_bloom_prompt_date';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAF3EE] text-[#3B282A]">
          <div className="max-w-md w-full rounded-xl border border-[#E5CFD1] bg-white p-6 text-center space-y-3">
            <h1 className="font-serif text-2xl font-semibold">Let&apos;s pause for a breath</h1>
            <p className="text-sm text-[#7B5D60]">
              Something unexpected happened while displaying your planner. Reloading usually fixes it right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#B86F7A] text-white text-sm font-semibold cursor-pointer"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function loadLocalData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_DATA;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      ...INITIAL_APP_DATA,
      ...parsed,
      settings: { ...INITIAL_APP_DATA.settings, ...(parsed.settings || {}) },
      manifestation: { ...INITIAL_APP_DATA.manifestation, ...(parsed.manifestation || {}) },
      finance: { ...INITIAL_APP_DATA.finance, ...(parsed.finance || {}) },
      wellness: { ...INITIAL_APP_DATA.wellness, ...(parsed.wellness || {}) },
      bloom: { ...INITIAL_APP_DATA.bloom, ...(parsed.bloom || {}) },
    };
  } catch {
    return INITIAL_APP_DATA;
  }
}

function PlannerApp() {
  const [data, setData] = useState<AppData>(() => loadLocalData());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [bloomOpen, setBloomOpen] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const cloudDirtySections = useRef<Set<keyof AppData>>(new Set());
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextCloudSave = useRef(false);

  // Sync active theme onto root element so global CSS tokens apply cleanly everywhere
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.settings.theme);
  }, [data.settings.theme]);

  // Persist locally automatically on every update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('Local storage write skipped (quota):', err);
    }
  }, [data]);

  // Startup Firestore connectivity check & Auth state listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const cloud = await loadUserCloudData(nextUser.uid);
          if (cloud) {
            skipNextCloudSave.current = true;
            setData((prev) => ({
              ...prev,
              ...cloud,
              settings: { ...prev.settings, ...(cloud.settings || {}), isGuest: false },
            }));
          }
        } catch (err) {
          console.warn('Cloud hydrate skipped:', err);
        }
      }
    });
    return unsub;
  }, []);

  // Debounced Firestore save when authenticated
  const scheduleCloudSync = useCallback(
    (nextData: AppData, changedKey?: keyof AppData) => {
      if (!authReady || !user) return;
      if (skipNextCloudSave.current) {
        skipNextCloudSave.current = false;
        return;
      }
      if (changedKey) cloudDirtySections.current.add(changedKey);
      if (syncTimer.current) clearTimeout(syncTimer.current);

      syncTimer.current = setTimeout(async () => {
        const dirty = Array.from(cloudDirtySections.current);
        cloudDirtySections.current.clear();
        try {
          if (dirty.includes('settings')) {
            await saveUserProfile(
              user.uid,
              nextData.settings.nickname,
              nextData.settings.theme,
              nextData.settings.hasOnboarded,
            );
          }
          const sectionKeys = [
            'dreamboard',
            'calendar',
            'manifestation',
            'goals',
            'todos',
            'finance',
            'wellness',
            'bloom',
          ] as const;
          for (const key of sectionKeys) {
            if (dirty.includes(key)) {
              await saveUserSection(user.uid, key, nextData);
            }
          }
        } catch (err) {
          console.warn('Background cloud sync paused:', err);
        }
      }, 1200);
    },
    [authReady, user],
  );

  const updateSlice = useCallback(
    <K extends keyof AppData>(key: K, value: AppData[K]) => {
      setData((prev) => {
        const next = { ...prev, [key]: value };
        scheduleCloudSync(next, key);
        return next;
      });
    },
    [scheduleCloudSync],
  );

  // Open Bloom Today automatically on the first visit each day (after onboarding)
  useEffect(() => {
    if (!data.settings.hasOnboarded) return;
    const todayKey = getTodayKey();
    const lastPrompt = localStorage.getItem(LAST_BLOOM_PROMPT_KEY);
    if (lastPrompt !== todayKey && !data.bloom.checkIns[todayKey]) {
      localStorage.setItem(LAST_BLOOM_PROMPT_KEY, todayKey);
      const timer = setTimeout(() => setBloomOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [data.settings.hasOnboarded, data.bloom.checkIns]);

  const handleCelebrate = useCallback((label: string) => {
    setCelebrationMessage(label);
  }, []);

  const handleSelectTheme = useCallback(
    (theme: ThemeId) => {
      updateSlice('settings', { ...data.settings, theme });
    },
    [data.settings, updateSlice],
  );

  const handleGoogleSignIn = useCallback(
    async (nickname?: string, theme?: ThemeId) => {
      setAuthError(null);
      try {
        const signedIn = await signInWithGoogle();
        const chosenNick = (nickname || data.settings.nickname || signedIn.displayName || 'Dreamer').slice(0, 40);
        const chosenTheme = theme || data.settings.theme;

        const existingCloud = await loadUserCloudData(signedIn.uid);
        if (existingCloud) {
          skipNextCloudSave.current = true;
          setData((prev) => ({
            ...prev,
            ...existingCloud,
            settings: {
              ...prev.settings,
              ...(existingCloud.settings || {}),
              hasOnboarded: true,
              isGuest: false,
            },
          }));
        } else {
          const nextData: AppData = {
            ...data,
            settings: {
              nickname: chosenNick,
              theme: chosenTheme,
              hasOnboarded: true,
              isGuest: false,
            },
          };
          setData(nextData);
          await saveUserProfile(signedIn.uid, chosenNick, chosenTheme, true);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
        if (!msg.includes('popup-closed-by-user')) {
          setAuthError('Could not complete Google sign-in right now. You can continue as a guest anytime.');
        }
      }
    },
    [data],
  );

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, isGuest: true },
    }));
  }, []);

  const handleContinueGuest = useCallback(
    (nickname: string, theme: ThemeId) => {
      const next = {
        ...data,
        settings: {
          nickname,
          theme,
          hasOnboarded: true,
          isGuest: true,
        },
      };
      setData(next);
    },
    [data],
  );

  const handleConfirmCimiwAction = useCallback(
    (action: CimiwProposedAction) => {
      if (action.type === 'add_task' && action.task) {
        updateSlice('todos', [
          {
            id: makeId('todo'),
            title: action.task.title,
            scope: action.task.scope,
            priority: action.task.priority,
            dueDate: action.task.dueDate,
            done: false,
            createdAt: getTodayKey(),
          },
          ...data.todos,
        ]);
        handleCelebrate(`Added task: "${action.task.title}"`);
      } else if (action.type === 'add_event' && action.event) {
        updateSlice('calendar', [
          ...data.calendar,
          {
            id: makeId('ev'),
            title: action.event.title,
            date: action.event.date,
            time: action.event.time,
            category: action.event.category,
            reminder: action.event.reminder,
            notes: action.event.notes,
          },
        ]);
        handleCelebrate(`Added event: "${action.event.title}"`);
      } else if (action.type === 'add_goal' && action.goal) {
        updateSlice('goals', [
          {
            id: makeId('goal'),
            title: action.goal.title,
            category: action.goal.category,
            why: action.goal.why,
            targetMonth: action.goal.targetMonth,
            steps: [],
          },
          ...data.goals,
        ]);
        handleCelebrate(`Added goal: "${action.goal.title}"`);
      } else if (action.type === 'add_expense' && action.expense) {
        updateSlice('finance', {
          ...data.finance,
          transactions: [
            {
              id: makeId('tx'),
              type: action.expense.type,
              amount: action.expense.amount,
              category: action.expense.category,
              description: action.expense.description,
              date: action.expense.date,
            },
            ...data.finance.transactions,
          ],
        });
        handleCelebrate(`Saved ${action.expense.type}: ${action.expense.description}`);
      }
    },
    [data.todos, data.calendar, data.goals, data.finance, updateSlice, handleCelebrate],
  );

  if (!data.settings.hasOnboarded) {
    return (
      <WelcomeFlow
        initialNickname={data.settings.nickname}
        initialTheme={data.settings.theme}
        onSelectTheme={handleSelectTheme}
        onContinueGuest={handleContinueGuest}
        onGoogleSignIn={(nick, theme) => handleGoogleSignIn(nick, theme)}
        authError={authError}
      />
    );
  }

  return (
    <>
      <ThemeShell
        theme={data.settings.theme}
        active={activeNav}
        onNavigate={setActiveNav}
        nickname={data.settings.nickname}
        onOpenBloom={() => setBloomOpen(true)}
      >
        {activeNav === 'dashboard' && (
          <DashboardView
            data={data}
            theme={data.settings.theme}
            onNavigate={setActiveNav}
            onOpenBloom={() => setBloomOpen(true)}
            onToggleTodo={(id) => {
              const next = data.todos.map((t) => {
                if (t.id !== id) return t;
                if (!t.done) handleCelebrate(`Nice work finishing "${t.title}"!`);
                return { ...t, done: !t.done };
              });
              updateSlice('todos', next);
            }}
          />
        )}

        {activeNav === 'dreamboard' && (
          <DreamboardView
            items={data.dreamboard}
            theme={data.settings.theme}
            nickname={data.settings.nickname}
            onChange={(next) => updateSlice('dreamboard', next)}
          />
        )}

        {activeNav === 'calendar' && (
          <CalendarView
            events={data.calendar}
            onChange={(next) => updateSlice('calendar', next)}
          />
        )}

        {activeNav === 'manifestation' && (
          <ManifestationView
            manifestation={data.manifestation}
            nickname={data.settings.nickname}
            onChange={(next) => updateSlice('manifestation', next)}
          />
        )}

        {activeNav === 'goals' && (
          <GoalsView
            goals={data.goals}
            onChange={(next) => updateSlice('goals', next)}
            onCelebrate={handleCelebrate}
          />
        )}

        {activeNav === 'todos' && (
          <TodosView
            todos={data.todos}
            onChange={(next) => updateSlice('todos', next)}
            onCelebrate={handleCelebrate}
          />
        )}

        {activeNav === 'finance' && (
          <FinanceView
            finance={data.finance}
            onChange={(next) => updateSlice('finance', next)}
          />
        )}

        {activeNav === 'wellness' && (
          <WellnessView
            wellness={data.wellness}
            bloom={data.bloom}
            onChange={(next) => updateSlice('wellness', next)}
            onCelebrate={handleCelebrate}
          />
        )}

        {activeNav === 'settings' && (
          <SettingsView
            data={data}
            userEmail={user?.email || null}
            onUpdateNickname={(nick) => updateSlice('settings', { ...data.settings, nickname: nick })}
            onSelectTheme={handleSelectTheme}
            onGoogleSignIn={() => handleGoogleSignIn()}
            onSignOut={handleSignOut}
            onImportBackup={(imported) => {
              const merged: AppData = {
                ...INITIAL_APP_DATA,
                ...imported,
                settings: { ...INITIAL_APP_DATA.settings, ...imported.settings, hasOnboarded: true },
              };
              setData(merged);
            }}
            onResetLocal={() => {
              localStorage.removeItem(STORAGE_KEY);
              setData({
                ...INITIAL_APP_DATA,
                settings: { ...data.settings, hasOnboarded: true },
              });
            }}
            authError={authError}
          />
        )}
      </ThemeShell>

      <BloomTodayModal
        open={bloomOpen}
        onClose={() => setBloomOpen(false)}
        theme={data.settings.theme}
        nickname={data.settings.nickname}
        bloom={data.bloom}
        onUpdateBloom={(next) => updateSlice('bloom', next)}
      />

      <CimiwChat
        theme={data.settings.theme}
        data={data}
        celebrationMessage={celebrationMessage}
        onClearCelebration={() => setCelebrationMessage(null)}
        onConfirmAction={handleConfirmCimiwAction}
      />
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <PlannerApp />
    </AppErrorBoundary>
  );
}
