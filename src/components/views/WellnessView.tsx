import { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { MOOD_OPTIONS } from '../../data/affirmations';
import { getTodayKey, makeId, MONTHS_2027 } from '../../lib/format';
import type { BloomState, JournalEntry, MoodId, MonthlyReflection, WellnessState } from '../../types/app';

interface WellnessViewProps {
  wellness: WellnessState;
  bloom: BloomState;
  onChange: (next: WellnessState) => void;
  onCelebrate: (label: string) => void;
}

export function WellnessView({ wellness, bloom, onChange, onCelebrate }: WellnessViewProps) {
  const [tab, setTab] = useState<'habits' | 'mood' | 'journal' | 'reflection'>('habits');
  const [newHabit, setNewHabit] = useState('');
  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');
  const [journalMood, setJournalMood] = useState<MoodId>('calm');
  const [reflectionMonth, setReflectionMonth] = useState('2027-01');

  const last7Days = useMemo(() => {
    const arr: { key: string; label: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      arr.push({ key, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }) });
    }
    return arr;
  }, []);

  const handleToggleHabit = (habitId: string, dateKey: string) => {
    onChange({
      ...wellness,
      habits: wellness.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateKey);
        if (!exists) onCelebrate(`Habit checked: ${h.name}!`);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey],
        };
      }),
    });
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    onChange({
      ...wellness,
      habits: [...wellness.habits, { id: makeId('hab'), name: newHabit.trim(), category: 'Daily', completedDates: [] }],
    });
    setNewHabit('');
  };

  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalContent.trim()) return;
    const entry: JournalEntry = {
      id: makeId('jr'),
      date: getTodayKey(),
      title: journalTitle.trim() || 'Quiet note',
      content: journalContent.trim(),
      mood: journalMood,
    };
    onChange({ ...wellness, journal: [entry, ...wellness.journal] });
    setJournalTitle('');
    setJournalContent('');
  };

  const currentReflection: MonthlyReflection = wellness.reflections[reflectionMonth] || {
    monthKey: reflectionMonth,
    wins: '',
    lessons: '',
    lettingGo: '',
    nextMonthIntention: '',
  };

  const updateReflection = (field: keyof MonthlyReflection, value: string) => {
    onChange({
      ...wellness,
      reflections: {
        ...wellness.reflections,
        [reflectionMonth]: { ...currentReflection, [field]: value },
      },
    });
  };

  const moodCounts = useMemo(() => {
    const counts: Record<MoodId, number> = { radiant: 0, calm: 0, happy: 0, tired: 0, sad: 0 };
    Object.values(bloom.checkIns).forEach((c) => {
      counts[c.mood] = (counts[c.mood] || 0) + 1;
    });
    return counts;
  }, [bloom.checkIns]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
          Habits, Mood &amp; Journal
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Gentle consistency, emotional awareness, and monthly reflections
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {([
          ['habits', 'Habit Tracker'],
          ['mood', 'Mood Tracker'],
          ['journal', 'Journal'],
          ['reflection', 'Monthly Reflection'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className="px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer border"
            style={{
              borderRadius: 'var(--radius-btn)',
              borderColor: tab === key ? 'var(--accent)' : 'var(--border)',
              backgroundColor: tab === key ? 'var(--accent)' : 'transparent',
              color: tab === key ? 'var(--accent-contrast)' : 'var(--text)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'habits' && (
        <div className="space-y-5">
          <form onSubmit={handleAddHabit} className="flex gap-2.5">
            <input
              type="text"
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              placeholder="Add a gentle daily habit..."
              className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[44px]">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="theme-card p-5 overflow-x-auto">
            <table className="w-full min-w-[460px]">
              <thead>
                <tr className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  <th className="text-left pb-3 font-medium">Habit</th>
                  {last7Days.map((d) => (
                    <th key={d.key} className="pb-3 font-medium text-center w-11">{d.label}</th>
                  ))}
                  <th className="w-9" />
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {wellness.habits.map((h) => (
                  <tr key={h.id} style={{ borderColor: 'var(--border)' }}>
                    <td className="py-3 pr-3 text-sm font-medium" style={{ color: 'var(--text)' }}>{h.name}</td>
                    {last7Days.map((d) => {
                      const done = h.completedDates.includes(d.key);
                      return (
                        <td key={d.key} className="py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleHabit(h.id, d.key)}
                            className="w-8 h-8 rounded-full border inline-flex items-center justify-center cursor-pointer transition-colors"
                            style={{
                              borderColor: done ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: done ? 'var(--accent)' : 'transparent',
                              color: '#FFFFFF',
                            }}
                            aria-label={`${h.name} on ${d.key}`}
                          >
                            {done && <Check className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...wellness, habits: wellness.habits.filter((x) => x.id !== h.id) })
                        }
                        className="w-7 h-7 inline-flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer"
                        aria-label={`Delete habit ${h.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'mood' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {MOOD_OPTIONS.map((m) => (
              <div key={m.id} className="theme-card p-4 text-center space-y-1">
                <div className="w-8 h-8 rounded-full mx-auto" style={{ backgroundColor: m.accentBg }} />
                <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{m.label}</div>
                <div className="font-mono-num text-xl font-bold" style={{ color: 'var(--accent)' }}>
                  {moodCounts[m.id] || 0}
                </div>
              </div>
            ))}
          </div>
          <div className="theme-card p-5 space-y-2">
            <h2 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Recent Check-Ins
            </h2>
            {Object.values(bloom.checkIns).length === 0 ? (
              <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
                Complete your first Bloom Today check-in to start seeing your gentle mood rhythm here.
              </p>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {Object.values(bloom.checkIns)
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 12)
                  .map((c) => {
                    const m = MOOD_OPTIONS.find((x) => x.id === c.mood);
                    return (
                      <li key={c.date} className="py-2.5 flex items-center justify-between gap-4 text-sm" style={{ borderColor: 'var(--border)' }}>
                        <div>
                          <span className="font-semibold" style={{ color: 'var(--text)' }}>{m?.label}</span>
                          {c.kindThing && <span className="ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>· {c.kindThing}</span>}
                        </div>
                        <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>{c.date}</span>
                      </li>
                    );
                  })}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="space-y-5">
          <form onSubmit={handleAddJournal} className="theme-card p-5 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={80}
                value={journalTitle}
                onChange={(e) => setJournalTitle(e.target.value)}
                placeholder="Entry title..."
                className="theme-input flex-1 px-3.5 py-2.5 text-sm min-h-[42px]"
              />
              <select
                value={journalMood}
                onChange={(e) => setJournalMood(e.target.value as MoodId)}
                className="theme-input px-3 py-2.5 text-sm min-h-[42px]"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={4}
              value={journalContent}
              onChange={(e) => setJournalContent(e.target.value)}
              placeholder="Write freely — this space belongs to you..."
              className="theme-input w-full p-3.5 text-sm leading-relaxed"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer min-h-[42px]">
              Save journal entry
            </button>
          </form>

          <div className="space-y-3">
            {wellness.journal.map((entry) => (
              <article key={entry.id} className="theme-card p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>{entry.title}</h3>
                    <span className="font-mono-num text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                      {entry.date} · {entry.mood}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...wellness, journal: wellness.journal.filter((j) => j.id !== entry.id) })
                    }
                    className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer"
                    aria-label={`Delete journal entry ${entry.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
                  {entry.content}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'reflection' && (
        <div className="theme-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
              Monthly Reflection
            </h2>
            <select
              value={reflectionMonth}
              onChange={(e) => setReflectionMonth(e.target.value)}
              className="theme-input px-3.5 py-2 text-sm min-h-[40px]"
            >
              {MONTHS_2027.map((m, idx) => (
                <option key={m} value={`2027-${String(idx + 1).padStart(2, '0')}`}>{m} 2027</option>
              ))}
            </select>
          </div>
          {([
            ['wins', 'Wins & sweet moments I am proud of'],
            ['lessons', 'Gentle lessons this month taught me'],
            ['lettingGo', 'What I am softly letting go of'],
            ['nextMonthIntention', 'My intention for next month'],
          ] as const).map(([field, label]) => (
            <div key={field}>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>{label}</label>
              <textarea
                rows={3}
                value={currentReflection[field]}
                onChange={(e) => updateReflection(field, e.target.value)}
                className="theme-input w-full p-3.5 text-sm leading-relaxed"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
