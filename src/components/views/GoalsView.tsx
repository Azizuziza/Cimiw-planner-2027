import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { makeId, MONTHS_2027 } from '../../lib/format';
import type { DreamCategory, GoalItem } from '../../types/app';

const CATEGORIES: DreamCategory[] = [
  'Career',
  'Finance',
  'Wellness',
  'Growth',
  'Home',
  'Travel',
  'Love',
  'Style',
];

interface GoalsViewProps {
  goals: GoalItem[];
  onChange: (next: GoalItem[]) => void;
  onCelebrate: (label: string) => void;
}

export function GoalsView({ goals, onChange, onCelebrate }: GoalsViewProps) {
  const [title, setTitle] = useState('');
  const [why, setWhy] = useState('');
  const [category, setCategory] = useState<DreamCategory>('Growth');
  const [targetMonth, setTargetMonth] = useState(11);
  const [stepDrafts, setStepDrafts] = useState<Record<string, { title: string; month: number }>>({});

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const goal: GoalItem = {
      id: makeId('goal'),
      title: title.trim(),
      why: why.trim() || 'A meaningful intention for my 2027 chapter.',
      category,
      targetMonth,
      steps: [],
    };
    onChange([goal, ...goals]);
    setTitle('');
    setWhy('');
  };

  const handleToggleStep = (goalId: string, stepId: string) => {
    const next = goals.map((g) => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        steps: g.steps.map((s) => {
          if (s.id !== stepId) return s;
          if (!s.done) onCelebrate(`Step completed: "${s.title}"!`);
          return { ...s, done: !s.done };
        }),
      };
    });
    onChange(next);
  };

  const handleAddStep = (goalId: string) => {
    const draft = stepDrafts[goalId];
    if (!draft || !draft.title.trim()) return;
    const next = goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            steps: [
              ...g.steps,
              { id: makeId('gs'), month: draft.month, title: draft.title.trim(), done: false },
            ].sort((a, b) => a.month - b.month),
          }
        : g,
    );
    onChange(next);
    setStepDrafts((prev) => ({ ...prev, [goalId]: { title: '', month: draft.month } }));
  };

  const handleDeleteGoal = (goalId: string) => {
    onChange(goals.filter((g) => g.id !== goalId));
  };

  const handleDeleteStep = (goalId: string, stepId: string) => {
    onChange(
      goals.map((g) =>
        g.id === goalId ? { ...g, steps: g.steps.filter((s) => s.id !== stepId) } : g,
      ),
    );
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
          2027 Goals &amp; Steps
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Break each meaningful dream into calm, monthly action steps
        </p>
      </div>

      {/* Add new goal */}
      <form onSubmit={handleAddGoal} className="theme-card p-5 space-y-3">
        <h2 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
          Add a new goal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal title (e.g. Launch my studio website)"
            className="theme-input px-3.5 py-2.5 text-sm min-h-[44px]"
          />
          <input
            type="text"
            maxLength={140}
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            placeholder="Why this matters to me..."
            className="theme-input px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as DreamCategory)}
            className="theme-input px-3 py-2 text-sm min-h-[42px]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={targetMonth}
            onChange={(e) => setTargetMonth(Number(e.target.value))}
            className="theme-input px-3 py-2 text-sm min-h-[42px]"
          >
            {MONTHS_2027.map((m, idx) => (
              <option key={m} value={idx}>Target: {m} 2027</option>
            ))}
          </select>
          <button
            type="submit"
            className="theme-btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Plus className="w-4 h-4" /> Create goal
          </button>
        </div>
      </form>

      {/* Goals list */}
      <div className="space-y-5">
        {goals.map((g) => {
          const doneCount = g.steps.filter((s) => s.done).length;
          const pct = g.steps.length > 0 ? Math.round((doneCount / g.steps.length) * 100) : 0;
          const draft = stepDrafts[g.id] || { title: '', month: 0 };

          return (
            <article key={g.id} className="theme-card p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                    {g.category} · Target {MONTHS_2027[g.targetMonth]} 2027
                  </span>
                  <h3 className="mt-0.5 font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
                    {g.title}
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    {g.why}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteGoal(g.id)}
                  className="w-9 h-9 flex items-center justify-center text-rose-500 opacity-65 hover:opacity-100 cursor-pointer shrink-0"
                  aria-label={`Delete goal ${g.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  <span>{doneCount} of {g.steps.length} monthly steps done</span>
                  <span className="font-mono-num font-semibold" style={{ color: 'var(--text)' }}>{pct}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--accent-soft)' }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                </div>
              </div>

              <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {g.steps.map((step) => (
                  <li key={step.id} className="py-2.5 flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleStep(g.id, step.id)}
                      className="w-6 h-6 rounded border flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        borderColor: step.done ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: step.done ? 'var(--accent)' : 'transparent',
                        color: '#fff',
                      }}
                      aria-label={`Toggle step ${step.title}`}
                    >
                      {step.done && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <span className="text-xs font-mono-num w-10 shrink-0" style={{ color: 'var(--accent)' }}>
                      {MONTHS_2027[step.month].slice(0, 3)}
                    </span>
                    <span className={`flex-1 text-sm ${step.done ? 'line-through opacity-55' : ''}`} style={{ color: 'var(--text)' }}>
                      {step.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteStep(g.id, step.id)}
                      className="w-7 h-7 flex items-center justify-center opacity-40 hover:opacity-100 text-rose-500 cursor-pointer"
                      aria-label="Delete step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <select
                  value={draft.month}
                  onChange={(e) =>
                    setStepDrafts((prev) => ({
                      ...prev,
                      [g.id]: { ...draft, month: Number(e.target.value) },
                    }))
                  }
                  className="theme-input px-3 py-2 text-xs sm:text-sm min-h-[40px]"
                >
                  {MONTHS_2027.map((m, idx) => (
                    <option key={m} value={idx}>{m.slice(0, 3)}</option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.title}
                  onChange={(e) =>
                    setStepDrafts((prev) => ({
                      ...prev,
                      [g.id]: { ...draft, title: e.target.value },
                    }))
                  }
                  placeholder="Add a monthly action step..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddStep(g.id);
                    }
                  }}
                  className="theme-input flex-1 px-3.5 py-2 text-sm min-h-[40px]"
                />
                <button
                  type="button"
                  onClick={() => handleAddStep(g.id)}
                  className="theme-btn-secondary px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer min-h-[40px]"
                >
                  Add step
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
