import { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { getTodayKey, makeId } from '../../lib/format';
import type { TodoItem, TodoPriority, TodoScope } from '../../types/app';

interface TodosViewProps {
  todos: TodoItem[];
  onChange: (next: TodoItem[]) => void;
  onCelebrate: (label: string) => void;
}

const PRIORITY_RANK: Record<TodoPriority, number> = { high: 0, medium: 1, low: 2 };

export function TodosView({ todos, onChange, onCelebrate }: TodosViewProps) {
  const [scope, setScope] = useState<TodoScope>('daily');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');

  const scopedTodos = useMemo(
    () =>
      todos
        .filter((t) => t.scope === scope)
        .sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]),
    [todos, scope],
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: TodoItem = {
      id: makeId('todo'),
      title: title.trim(),
      scope,
      priority,
      done: false,
      createdAt: getTodayKey(),
    };
    onChange([item, ...todos]);
    setTitle('');
  };

  const handleToggle = (id: string) => {
    onChange(
      todos.map((t) => {
        if (t.id !== id) return t;
        if (!t.done) onCelebrate(`Yay! You finished "${t.title}".`);
        return { ...t, done: !t.done };
      }),
    );
  };

  const handleDelete = (id: string) => {
    onChange(todos.filter((t) => t.id !== id));
  };

  const doneInScope = scopedTodos.filter((t) => t.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
            To-Do List
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Daily, weekly, and monthly intentions sorted by priority
          </p>
        </div>
        <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>
          {doneInScope} / {scopedTodos.length} completed
        </span>
      </div>

      {/* Scope Tabs */}
      <div className="grid grid-cols-3 gap-2 max-w-md">
        {(['daily', 'weekly', 'monthly'] as TodoScope[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setScope(s)}
            className="py-2.5 text-sm font-semibold capitalize border cursor-pointer"
            style={{
              borderRadius: 'var(--radius-btn)',
              borderColor: scope === s ? 'var(--accent)' : 'var(--border)',
              backgroundColor: scope === s ? 'var(--accent)' : 'transparent',
              color: scope === s ? 'var(--accent-contrast)' : 'var(--text)',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Add task */}
      <form onSubmit={handleAdd} className="theme-card p-4 flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          maxLength={140}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Add a ${scope} task...`}
          className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TodoPriority)}
          className="theme-input px-3 py-2.5 text-sm min-h-[44px]"
          aria-label="Priority"
        >
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
        <button
          type="submit"
          className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* Task list */}
      <div className="theme-card divide-y px-5" style={{ borderColor: 'var(--border)' }}>
        {scopedTodos.length === 0 ? (
          <p className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Your {scope} list is calm and clear. Add your next gentle step above.
          </p>
        ) : (
          scopedTodos.map((task) => (
            <div key={task.id} className="py-3.5 flex items-center gap-3.5" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => handleToggle(task.id)}
                className="w-6 h-6 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                style={{
                  borderColor: task.done ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: task.done ? 'var(--accent)' : 'transparent',
                  color: '#fff',
                }}
                aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}
              >
                {task.done && <Check className="w-3.5 h-3.5" />}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm sm:text-base ${task.done ? 'line-through opacity-55' : ''}`}
                  style={{ color: 'var(--text)' }}
                >
                  {task.title}
                </p>
              </div>
              <span
                className="text-xs font-medium capitalize shrink-0"
                style={{
                  color:
                    task.priority === 'high'
                      ? '#B84A5A'
                      : task.priority === 'medium'
                        ? 'var(--accent)'
                        : 'var(--text-muted)',
                }}
              >
                {task.priority}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(task.id)}
                className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer shrink-0"
                aria-label={`Delete ${task.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
