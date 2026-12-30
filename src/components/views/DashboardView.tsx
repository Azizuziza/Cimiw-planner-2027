import {
  ArrowRight,
  BookHeart,
  CalendarDays,
  Check,
  CheckSquare,
  Heart,
  Image as ImageIcon,
  Settings,
  Target,
  Wallet,
} from 'lucide-react';
import { BLOOM_CARDS, MOOD_OPTIONS } from '../../data/affirmations';
import { getDailyCimiwPose } from '../../data/cimiwPoses';
import { computeGentleStreak, formatIDR, formatReadableDate, get2027Progress, getTodayKey } from '../../lib/format';
import type { AppData, NavSection, ThemeId } from '../../types/app';
import { CimiwAvatar } from '../CimiwAvatar';

interface DashboardViewProps {
  data: AppData;
  theme: ThemeId;
  onNavigate: (section: NavSection) => void;
  onOpenBloom: () => void;
  onToggleTodo: (id: string) => void;
}

export function DashboardView({
  data,
  theme,
  onNavigate,
  onOpenBloom,
  onToggleTodo,
}: DashboardViewProps) {
  const todayKey = getTodayKey();
  const progress = get2027Progress();
  const streak = computeGentleStreak(data.bloom.checkIns);
  const todayCheckIn = data.bloom.checkIns[todayKey];
  const todayCard = todayCheckIn ? BLOOM_CARDS.find((c) => c.id === todayCheckIn.cardId) : null;
  const todayMood = todayCheckIn ? MOOD_OPTIONS.find((m) => m.id === todayCheckIn.mood) : null;
  const dailyPose = getDailyCimiwPose();

  const todaysTasks = data.todos.filter((t) => t.scope === 'daily').slice(0, 5);
  const completedCount = data.todos.filter((t) => t.done).length;
  const totalSavings = data.finance.savingsGoals.reduce((acc, s) => acc + s.currentAmount, 0);
  const totalTarget = data.finance.savingsGoals.reduce((acc, s) => acc + s.targetAmount, 0);

  const shortcuts: { id: NavSection; title: string; detail: string; icon: typeof ImageIcon }[] = [
    { id: 'dreamboard', title: 'Dreamboard', detail: `${data.dreamboard.length} vision cards`, icon: ImageIcon },
    { id: 'calendar', title: '2027 Calendar', detail: `${data.calendar.length} events`, icon: CalendarDays },
    { id: 'manifestation', title: 'Manifestation', detail: 'Letter & affirmations', icon: BookHeart },
    { id: 'goals', title: 'Goals & Steps', detail: `${data.goals.length} active goals`, icon: Target },
    { id: 'todos', title: 'To-Do List', detail: `${completedCount}/${data.todos.length} done`, icon: CheckSquare },
    {
      id: 'finance',
      title: 'Finance (IDR)',
      detail: `${formatIDR(totalSavings)} saved`,
      icon: Wallet,
    },
    {
      id: 'wellness',
      title: 'Habits & Journal',
      detail: `${data.wellness.habits.length} daily habits`,
      icon: Heart,
    },
    { id: 'settings', title: 'Settings', detail: 'Theme & backup', icon: Settings },
  ];

  const isLuxury = theme === 'luxury';
  const isElegant = theme === 'elegant';
  const isCute = theme === 'cute';
  const isPastel = theme === 'pastel';

  const heroAlign = isLuxury ? 'text-center items-center' : 'text-left items-start';

  return (
    <div className="space-y-8">
      {/* Greeting Hero — structurally adapted per theme */}
      <section
        className={`flex flex-col ${
          isLuxury
            ? 'items-center text-center gap-5 pb-8 border-b'
            : 'md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b'
        }`}
        style={{ borderColor: 'var(--border)' }}
      >
        <div className={`flex flex-col ${heroAlign} max-w-2xl`}>
          <p className="text-xs font-medium tracking-wider uppercase" style={{ color: 'var(--accent)' }}>
            {formatReadableDate()} · {progress.label}
          </p>
          <h1
            className={`mt-2 leading-[1.1] text-balance ${
              theme === 'feminine'
                ? 'font-display text-5xl sm:text-6xl'
                : isLuxury
                  ? 'font-display text-3xl sm:text-5xl tracking-[0.06em]'
                  : 'font-display text-3xl sm:text-5xl font-semibold'
            }`}
            style={{ color: 'var(--text)' }}
          >
            Welcome back, {data.settings.nickname}
          </h1>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Dream it. Plan it. Live it. Take one calm step toward the life you are designing for 2027.
          </p>

          {/* 2027 Progress / Countdown bar */}
          <div className={`mt-4 w-full ${isLuxury ? 'max-w-md mx-auto' : 'max-w-md'}`}>
            <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
              <span>{progress.mode === 'countdown' ? 'Countdown to 2027' : '2027 Year Progress'}</span>
              <span className="font-mono-num font-semibold" style={{ color: 'var(--text)' }}>
                {progress.mode === 'countdown' ? `${progress.daysLeft}d left` : `${progress.percent}%`}
              </span>
            </div>
            <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--accent-soft)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress.mode === 'countdown' ? 6 : progress.percent}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 shrink-0 text-center max-w-[200px]">
          <CimiwAvatar theme={theme} size={isLuxury ? 'xl' : 'lg'} pose={dailyPose.id} wave />
          <span className="text-[11px] font-medium leading-tight" style={{ color: 'var(--text-muted)' }}>
            {dailyPose.label} · tap Cimiw!
          </span>
        </div>
      </section>

      {/* Main Split: Bloom Today + Today's Tasks */}
      <section className={`grid grid-cols-1 ${isElegant ? 'lg:grid-cols-12 gap-10' : 'lg:grid-cols-2 gap-6'}`}>
        {/* Bloom Today Daily Check-in */}
        <div
          className={`${isElegant ? 'lg:col-span-7 border-t pt-6' : 'theme-card p-6'} flex flex-col justify-between gap-5 ${
            isPastel ? 'bg-white/85 backdrop-blur-xs' : ''
          }`}
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Daily Check-In
              </span>
              <h2 className="mt-1 font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
                Bloom Today
              </h2>
            </div>
            <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
              {streak > 0 ? `${streak}d streak` : 'Ready'}
            </span>
          </div>

          {todayCard ? (
            <div className="space-y-3">
              <p className="font-heading italic text-xl sm:text-2xl leading-snug" style={{ color: 'var(--text)' }}>
                “{todayCard.text}”
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Feeling {todayMood?.label || 'present'} · {todayCard.pillar}
                {todayCheckIn?.kindThing ? ` · Kind act: ${todayCheckIn.kindThing}` : ''}
              </p>
            </div>
          ) : (
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Check in with how you feel, flip your daily affirmation card, and write one kind thing you will do for
              yourself today.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenBloom}
              className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
            >
              <span>{todayCard ? 'Open today’s card' : 'Start daily check-in'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Today's Tasks */}
        <div
          className={`${isElegant ? 'lg:col-span-5 border-t pt-6' : 'theme-card p-6'} flex flex-col justify-between gap-4`}
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
              Today&apos;s Focus
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('todos')}
              className="text-xs font-medium hover:underline cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              View all tasks
            </button>
          </div>

          {todaysTasks.length === 0 ? (
            <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
              No daily tasks yet. Add a gentle intention for today.
            </p>
          ) : (
            <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {todaysTasks.map((task) => (
                <li key={task.id} className="py-2.5 flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => onToggleTodo(task.id)}
                    className="w-6 h-6 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    style={{
                      borderColor: task.done ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: task.done ? 'var(--accent)' : 'transparent',
                      color: '#FFFFFF',
                    }}
                    aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}
                  >
                    {task.done && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${task.done ? 'line-through opacity-55' : ''}`}
                    style={{ color: 'var(--text)' }}
                  >
                    {task.title}
                  </span>
                  <span className="text-xs capitalize shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>Savings progress</span>
            <span className="font-mono-num" style={{ color: 'var(--text)' }}>
              {totalTarget > 0 ? Math.round((totalSavings / totalTarget) * 100) : 0}% of IDR goal
            </span>
          </div>
        </div>
      </section>

      {/* Shortcuts Grid — transforms into bubbly tiles (Cute), clean hairline index (Elegant), floating cloud cards (Pastel), etc. */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Explore Your 2027 Space
          </h2>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Everything saves automatically
          </span>
        </div>

        <div
          className={`grid gap-3.5 ${
            isCute
              ? 'grid-cols-2 lg:grid-cols-4'
              : isElegant
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t pt-4'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
          }`}
          style={{ borderColor: 'var(--border)' }}
        >
          {shortcuts.map((sc, idx) => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onNavigate(sc.id)}
                className={`group text-left transition-transform hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-4 ${
                  isElegant
                    ? 'p-4 border-b hover:bg-black/[0.02]'
                    : isCute
                      ? 'theme-card p-5 border-2'
                      : 'theme-card p-4'
                } ${isPastel && idx % 2 === 1 ? 'sm:translate-y-1.5' : ''}`}
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor:
                    isCute && idx % 4 === 0
                      ? '#FFF3C4'
                      : isCute && idx % 4 === 1
                        ? '#EFE7FF'
                        : isCute && idx % 4 === 2
                          ? '#FFE4F0'
                          : isCute && idx % 4 === 3
                            ? '#DCF3EC'
                            : isElegant
                              ? 'transparent'
                              : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                  <ArrowRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--text)' }} />
                </div>
                <div>
                  <div className="font-heading text-base font-semibold" style={{ color: 'var(--text)' }}>
                    {sc.title}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {sc.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
