import { MOOD_OPTIONS } from '../data/affirmations';
import { formatIDR, getTodayKey } from './format';
import type { AppData } from '../types/app';

/**
 * Ultra-compact grounded snapshot for fast AI TTFT (~400-800 chars instead of verbose JSON).
 * Only includes real saved planner facts — never invents data.
 */
export function buildGroundedContext(data: AppData): string {
  const todayKey = getTodayKey();
  const doneTodos = data.todos.filter((t) => t.done);
  const pendingTodos = data.todos.filter((t) => !t.done);

  const upcomingEvents = [...data.calendar]
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 5)
    .map((e) => `${e.date} ${e.time} ${e.title}`);

  const goalLines = data.goals
    .slice(0, 5)
    .map((g) => `${g.title} (${g.steps.filter((s) => s.done).length}/${g.steps.length} steps)`);

  const income = data.finance.transactions
    .filter((t) => t.type === 'income')
    .reduce((a, t) => a + t.amount, 0);
  const expense = data.finance.transactions
    .filter((t) => t.type === 'expense')
    .reduce((a, t) => a + t.amount, 0);
  const savedTotal = data.finance.savingsGoals.reduce((a, s) => a + s.currentAmount, 0);

  const todayCheckIn = data.bloom.checkIns[todayKey];
  const emptyAreas = getEmptyAreas(data).slice(0, 4);

  return [
    `Today: ${todayKey}`,
    `Tasks done (${doneTodos.length}): ${doneTodos.slice(0, 5).map((t) => t.title).join(', ') || 'none'}`,
    `Tasks pending (${pendingTodos.length}): ${pendingTodos.slice(0, 6).map((t) => `${t.title} [${t.scope}/${t.priority}]`).join(', ') || 'none'}`,
    `Events: ${upcomingEvents.join('; ') || 'none'}`,
    `Goals: ${goalLines.join('; ') || 'none'}`,
    `Finance (IDR): income ${formatIDR(income)}, expense ${formatIDR(expense)}, saved ${formatIDR(savedTotal)}`,
    `Habits: ${data.wellness.habits.map((h) => `${h.name}(${h.completedDates.length})`).join(', ') || 'none'}`,
    `Mood today: ${todayCheckIn ? `${todayCheckIn.mood} (${todayCheckIn.kindThing || 'no kindness note'})` : 'not checked in yet'}`,
    `Journal entries: ${data.wellness.journal.length} | Dreamboard cards: ${data.dreamboard.length}`,
    emptyAreas.length > 0 ? `Empty/light: ${emptyAreas.join(' | ')}` : 'Empty/light: none',
  ].join('\n');
}

export function getEmptyAreas(data: AppData): string[] {
  const gaps: string[] = [];
  const todayKey = getTodayKey();
  const uploadedPhotos = data.dreamboard.filter((d) => Boolean(d.imageUrl)).length;

  if (uploadedPhotos < 8) {
    gaps.push(`Dreamboard: ${uploadedPhotos} photos uploaded (${data.dreamboard.length - uploadedPhotos} cards ready for your photos).`);
  }
  if (data.calendar.length === 0) {
    gaps.push('2027 Calendar: No events added yet.');
  } else if (data.calendar.filter((e) => e.reminder).length === 0) {
    gaps.push('2027 Calendar: No reminders switched on yet.');
  }
  if (!data.bloom.checkIns[todayKey]) {
    gaps.push('Bloom Today: Today’s mood check-in & affirmation card are still waiting.');
  }
  if (data.manifestation.affirmations.length === 0) {
    gaps.push('Manifestation: No personal affirmations saved yet.');
  }
  if (!data.manifestation.letter2027.trim()) {
    gaps.push('Manifestation: "My 2027 Letter" is still blank.');
  }
  if (data.manifestation.gratitude.length === 0) {
    gaps.push('Manifestation: Gratitude list is empty.');
  }
  if (data.goals.length === 0) {
    gaps.push('Goals: No 2027 goals created yet.');
  } else {
    const stepLess = data.goals.filter((g) => g.steps.length === 0);
    if (stepLess.length > 0) {
      gaps.push(`Goals: "${stepLess[0].title}" has no monthly action steps yet.`);
    }
  }
  if (data.todos.filter((t) => t.scope === 'daily').length === 0) {
    gaps.push('To-Do List: No daily tasks added yet.');
  }
  if (data.todos.filter((t) => t.scope === 'weekly').length === 0) {
    gaps.push('To-Do List: No weekly tasks added yet.');
  }
  if (data.todos.filter((t) => t.scope === 'monthly').length === 0) {
    gaps.push('To-Do List: No monthly tasks added yet.');
  }
  if (data.finance.transactions.length === 0) {
    gaps.push('Finance (IDR): No income or expense entries recorded yet.');
  }
  if (data.finance.savingsGoals.length === 0) {
    gaps.push('Finance (IDR): No savings goals created yet.');
  }
  if (data.wellness.habits.length === 0) {
    gaps.push('Habits: No daily habits added yet.');
  }
  if (data.wellness.journal.length === 0) {
    gaps.push('Journal: No journal entries written yet.');
  }
  if (Object.keys(data.wellness.reflections).length === 0) {
    gaps.push('Monthly Reflection: No 2027 monthly reflection written yet.');
  }

  return gaps;
}

export function buildLocalRecap(data: AppData, period: 'daily' | 'weekly' | 'monthly'): string {
  const todayKey = getTodayKey();
  const now = new Date();
  const msDay = 1000 * 60 * 60 * 24;

  const isWithin = (dateStr: string) => {
    if (!dateStr) return false;
    if (period === 'daily') return dateStr === todayKey;
    const d = new Date(`${dateStr}T12:00:00`);
    const diffDays = (now.getTime() - d.getTime()) / msDay;
    if (period === 'weekly') return diffDays >= -1 && diffDays <= 7;
    return dateStr.slice(0, 7) === todayKey.slice(0, 7);
  };

  const scopeFilter = period === 'daily' ? 'daily' : period === 'weekly' ? 'weekly' : 'monthly';
  const relevantTodos =
    period === 'daily'
      ? data.todos.filter((t) => t.scope === 'daily')
      : period === 'weekly'
        ? data.todos.filter((t) => t.scope === 'daily' || t.scope === 'weekly')
        : data.todos;

  const doneCount = relevantTodos.filter((t) => t.done).length;
  const pendingCount = relevantTodos.length - doneCount;

  const events = data.calendar
    .filter((e) => (period === 'daily' ? e.date === todayKey : true))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, period === 'daily' ? 4 : 5);

  const txInPeriod = data.finance.transactions.filter((tx) => isWithin(tx.date));
  const spendInPeriod = txInPeriod
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const goalLines =
    data.goals.length === 0
      ? 'No goals saved yet.'
      : data.goals
          .slice(0, 4)
          .map((g) => {
            const done = g.steps.filter((s) => s.done).length;
            return `• ${g.title}: ${done}/${g.steps.length} steps`;
          })
          .join('\n');

  const habitsChecked = data.wellness.habits.reduce(
    (acc, h) => acc + h.completedDates.filter((d) => isWithin(d)).length,
    0,
  );

  const moodEntries = Object.values(data.bloom.checkIns).filter((c) => isWithin(c.date));
  const moodSummary =
    moodEntries.length === 0
      ? 'No check-ins logged for this period yet.'
      : moodEntries.reduce((acc, c) => {
          const label = MOOD_OPTIONS.find((m) => m.id === c.mood)?.label || c.mood;
          acc[label] = (acc[label] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

  const moodText =
    typeof moodSummary === 'string'
      ? moodSummary
      : Object.entries(moodSummary)
          .map(([k, v]) => `${k} (${v})`)
          .join(', ');

  const title =
    period === 'daily'
      ? `Here is your Daily Recap (${todayKey}), straight from your saved planner:`
      : period === 'weekly'
        ? 'Here is your Weekly Recap (past 7 days + upcoming), using only your saved entries:'
        : `Here is your Monthly Recap (${todayKey.slice(0, 7)}), from your saved planner:`;

  return [
    title,
    `• Tasks (${scopeFilter} view): ${doneCount} completed, ${pendingCount} pending`,
    `• Upcoming events: ${events.length > 0 ? events.map((e) => `${e.date} ${e.title}`).join('; ') : 'None saved for this window'}`,
    `• Spending recorded in window: ${txInPeriod.length > 0 ? formatIDR(spendInPeriod) : 'No entries recorded in this window'}`,
    `• Habits checked in window: ${habitsChecked}`,
    `• Mood check-ins: ${moodText}`,
    `Goals:\n${goalLines}`,
  ].join('\n\n');
}

export function buildEmptyCheckMessage(data: AppData): string {
  const gaps = getEmptyAreas(data);
  if (gaps.length === 0) {
    return 'Meow—look at you! Every corner of your 2027 planner already has notes inside. Want to plan a fresh goal step together?';
  }
  const top = gaps.slice(0, 6).map((g) => `• ${g}`).join('\n');
  return `Here is what is still empty or light in your planner right now:\n\n${top}\n\nPick just one and tell me — I will help you fill it right in.`;
}
