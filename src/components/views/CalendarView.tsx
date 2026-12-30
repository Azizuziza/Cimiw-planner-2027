import { useMemo, useState } from 'react';
import { Bell, BellOff, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { getDaysInMonth, getFirstWeekdayOfMonth, makeId, MONTHS_2027, WEEKDAYS_SHORT } from '../../lib/format';
import type { CalendarEvent } from '../../types/app';

interface CalendarViewProps {
  events: CalendarEvent[];
  onChange: (next: CalendarEvent[]) => void;
}

const EVENT_CATEGORIES: CalendarEvent['category'][] = [
  'Personal',
  'Career',
  'Wellness',
  'Celebration',
  'Finance',
];

export function CalendarView({ events, onChange }: CalendarViewProps) {
  const [month, setMonth] = useState(0); // 0 = January 2027
  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('monthly');
  const [weekStartDay, setWeekStartDay] = useState(1);
  const [selectedDate, setSelectedDate] = useState('2027-01-01');
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<CalendarEvent['category']>('Personal');
  const [reminder, setReminder] = useState(true);
  const [notes, setNotes] = useState('');

  const daysInMonth = getDaysInMonth(2027, month);
  const firstWeekday = getFirstWeekdayOfMonth(2027, month);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const ev of events) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [events]);

  const toKey = (dayNum: number) =>
    `2027-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ev: CalendarEvent = {
      id: makeId('ev'),
      title: title.trim(),
      date: selectedDate,
      time,
      category,
      reminder,
      notes: notes.trim() || undefined,
    };
    onChange([...events, ev]);
    setTitle('');
    setNotes('');
    setShowAdd(false);
  };

  const handleToggleReminder = (id: string) => {
    onChange(events.map((ev) => (ev.id === id ? { ...ev, reminder: !ev.reminder } : ev)));
  };

  const handleDelete = (id: string) => {
    onChange(events.filter((ev) => ev.id !== id));
  };

  const selectedEvents = eventsByDate[selectedDate] || [];
  const upcomingReminders = useMemo(
    () =>
      [...events]
        .filter((e) => e.reminder)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
        .slice(0, 5),
    [events],
  );

  const weekDays = useMemo(() => {
    const list: number[] = [];
    for (let d = weekStartDay; d < weekStartDay + 7 && d <= daysInMonth; d++) {
      list.push(d);
    }
    return list;
  }, [weekStartDay, daysInMonth]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
            2027 Calendar
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Automatic monthly &amp; weekly planner with events and gentle reminders
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex p-1 border" style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-btn)' }}>
            {(['monthly', 'weekly'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className="px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer"
                style={{
                  borderRadius: 'calc(var(--radius-btn) - 2px)',
                  backgroundColor: viewMode === mode ? 'var(--accent)' : 'transparent',
                  color: viewMode === mode ? 'var(--accent-contrast)' : 'var(--text)',
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="theme-btn-primary px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Plus className="w-4 h-4" /> Add event
          </button>
        </div>
      </div>

      {/* Month Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            const next = (month + 11) % 12;
            setMonth(next);
            setWeekStartDay(1);
            setSelectedDate(`2027-${String(next + 1).padStart(2, '0')}-01`);
          }}
          className="theme-btn-secondary w-10 h-10 flex items-center justify-center cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
          {MONTHS_2027[month]} 2027
        </h2>
        <button
          type="button"
          onClick={() => {
            const next = (month + 1) % 12;
            setMonth(next);
            setWeekStartDay(1);
            setSelectedDate(`2027-${String(next + 1).padStart(2, '0')}-01`);
          }}
          className="theme-btn-secondary w-10 h-10 flex items-center justify-center cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 theme-card p-4 sm:p-5">
          {viewMode === 'monthly' ? (
            <>
              <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {WEEKDAYS_SHORT.map((d) => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <div key={`pad-${i}`} className="h-14 sm:h-20" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const key = toKey(dayNum);
                  const dayEvents = eventsByDate[key] || [];
                  const isSel = selectedDate === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDate(key)}
                      className="h-14 sm:h-20 p-1.5 text-left border flex flex-col justify-between cursor-pointer transition-colors"
                      style={{
                        borderRadius: 'var(--radius-btn)',
                        borderColor: isSel ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: isSel ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <span className="font-mono-num text-xs font-semibold" style={{ color: 'var(--text)' }}>
                        {dayNum}
                      </span>
                      <div className="space-y-0.5 overflow-hidden">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className="truncate text-[10px] leading-tight px-1 rounded"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setWeekStartDay((d) => Math.max(1, d - 7))}
                  className="theme-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                >
                  Previous week
                </button>
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Days {weekDays[0]}–{weekDays[weekDays.length - 1]}
                </span>
                <button
                  type="button"
                  onClick={() => setWeekStartDay((d) => Math.min(Math.max(1, daysInMonth - 6), d + 7))}
                  className="theme-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                >
                  Next week
                </button>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {weekDays.map((dayNum) => {
                  const key = toKey(dayNum);
                  const wd = WEEKDAYS_SHORT[new Date(2027, month, dayNum).getDay()];
                  const dayEvents = eventsByDate[key] || [];
                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedDate(key)}
                      className="py-3 flex items-start gap-4 cursor-pointer"
                    >
                      <div className="w-16 shrink-0">
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{wd}</div>
                        <div className="font-mono-num text-lg font-semibold" style={{ color: selectedDate === key ? 'var(--accent)' : 'var(--text)' }}>
                          {dayNum}
                        </div>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {dayEvents.length === 0 ? (
                          <span className="text-xs opacity-60" style={{ color: 'var(--text-muted)' }}>Open day</span>
                        ) : (
                          dayEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="p-2.5 border flex items-center justify-between gap-2"
                              style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-btn)', backgroundColor: 'var(--bg-subtle)' }}
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{ev.title}</div>
                                <div className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>{ev.time} · {ev.category}</div>
                              </div>
                              {ev.reminder && <Bell className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Selected day agenda & reminders */}
        <div className="lg:col-span-4 space-y-5">
          <div className="theme-card p-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
                {selectedDate}
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                + Add
              </button>
            </div>
            {selectedEvents.length === 0 ? (
              <p className="text-sm py-3" style={{ color: 'var(--text-muted)' }}>
                No plans scheduled for this date yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {selectedEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="p-3 border space-y-1"
                    style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-btn)', backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{ev.title}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleReminder(ev.id)}
                          className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          aria-label={ev.reminder ? 'Disable reminder' : 'Enable reminder'}
                        >
                          {ev.reminder ? (
                            <Bell className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                          ) : (
                            <BellOff className="w-3.5 h-3.5 opacity-50" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ev.id)}
                          className="w-7 h-7 flex items-center justify-center text-rose-500 cursor-pointer"
                          aria-label={`Delete ${ev.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {ev.time} · {ev.category}
                    </p>
                    {ev.notes && (
                      <p className="text-xs pt-0.5" style={{ color: 'var(--text-muted)' }}>{ev.notes}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="theme-card p-5 space-y-3">
            <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Reminders
            </h3>
            {upcomingReminders.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No reminders toggled on.</p>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {upcomingReminders.map((r) => (
                  <li key={r.id} className="py-2 flex items-center justify-between gap-2 text-xs" style={{ borderColor: 'var(--border)' }}>
                    <span className="truncate font-medium" style={{ color: 'var(--text)' }}>{r.title}</span>
                    <span className="font-mono-num shrink-0" style={{ color: 'var(--text-muted)' }}>{r.date.slice(5)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <form
            onSubmit={handleAddEvent}
            className="theme-card w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
                New 2027 Event
              </h2>
              <button type="button" onClick={() => setShowAdd(false)} className="w-9 h-9 flex items-center justify-center rounded-full cursor-pointer" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Event title</label>
              <input
                required
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly self-care evening"
                className="theme-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Date</label>
                <input
                  type="date"
                  min="2027-01-01"
                  max="2027-12-31"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="theme-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="theme-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
                  className="theme-input w-full px-3 py-2.5 text-sm"
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer pb-2" style={{ color: 'var(--text)' }}>
                <input
                  type="checkbox"
                  checked={reminder}
                  onChange={(e) => setReminder(e.target.checked)}
                />
                Set reminder
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Notes (optional)</label>
              <textarea
                rows={2}
                maxLength={240}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="theme-input w-full px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="theme-btn-secondary px-4 py-2 text-sm cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="theme-btn-primary px-5 py-2 text-sm font-semibold cursor-pointer">
                Save event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
