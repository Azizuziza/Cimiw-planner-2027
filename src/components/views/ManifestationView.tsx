import { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { getTodayKey, makeId } from '../../lib/format';
import type { ManifestationState } from '../../types/app';

interface ManifestationViewProps {
  manifestation: ManifestationState;
  nickname: string;
  onChange: (next: ManifestationState) => void;
}

export function ManifestationView({ manifestation, nickname, onChange }: ManifestationViewProps) {
  const [tab, setTab] = useState<'affirmations' | 'vision' | 'gratitude' | 'letter'>('affirmations');
  const [newAff, setNewAff] = useState('');
  const [newVision, setNewVision] = useState('');
  const [newGrat, setNewGrat] = useState('');
  const [askingCimiw, setAskingCimiw] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAddAffirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAff.trim()) return;
    onChange({ ...manifestation, affirmations: [newAff.trim(), ...manifestation.affirmations] });
    setNewAff('');
  };

  const handleSuggestAffirmation = async () => {
    setAskingCimiw(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/cimiw/affirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, mood: 'hopeful' }),
      });
      const data = (await resp.json()) as { affirmation?: string; error?: string };
      if (!resp.ok || !data.affirmation) {
        setAiError(data.error || 'Could not ask Cimiw for an affirmation right now.');
      } else {
        onChange({ ...manifestation, affirmations: [data.affirmation, ...manifestation.affirmations] });
      }
    } catch {
      setAiError('Unable to connect to Cimiw right now.');
    } finally {
      setAskingCimiw(false);
    }
  };

  const handleAddVision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVision.trim()) return;
    onChange({ ...manifestation, visionStatements: [...manifestation.visionStatements, newVision.trim()] });
    setNewVision('');
  };

  const handleAddGratitude = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGrat.trim()) return;
    onChange({
      ...manifestation,
      gratitude: [{ id: makeId('grat'), date: getTodayKey(), text: newGrat.trim() }, ...manifestation.gratitude],
    });
    setNewGrat('');
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
          Manifestation Studio
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Affirmations, vision statements, gratitude notes, and your letter to December 2027
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {([
          ['affirmations', 'Affirmations'],
          ['vision', 'Vision Statements'],
          ['gratitude', 'Gratitude'],
          ['letter', 'My 2027 Letter'],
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

      {tab === 'affirmations' && (
        <div className="space-y-5">
          <form onSubmit={handleAddAffirmation} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newAff}
              onChange={(e) => setNewAff(e.target.value)}
              placeholder="Write a personal affirmation for 2027..."
              maxLength={180}
              className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]">
              <Plus className="w-4 h-4" /> Add
            </button>
            <button
              type="button"
              onClick={handleSuggestAffirmation}
              disabled={askingCimiw}
              className="theme-btn-secondary px-4 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] disabled:opacity-60 whitespace-nowrap"
            >
              {askingCimiw && <Loader2 className="w-4 h-4 animate-spin" />}
              Ask Cimiw
            </button>
          </form>
          {aiError && <p className="text-xs text-rose-600" role="alert">{aiError}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {manifestation.affirmations.map((aff, idx) => (
              <div
                key={`${idx}-${aff.slice(0, 12)}`}
                className="theme-card p-5 flex items-start justify-between gap-3"
              >
                <p className="font-heading italic text-lg leading-snug" style={{ color: 'var(--text)' }}>
                  “{aff}”
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...manifestation,
                      affirmations: manifestation.affirmations.filter((_, i) => i !== idx),
                    })
                  }
                  className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer shrink-0"
                  aria-label="Delete affirmation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'vision' && (
        <div className="space-y-5">
          <form onSubmit={handleAddVision} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newVision}
              onChange={(e) => setNewVision(e.target.value)}
              placeholder="Describe how your 2027 life feels..."
              maxLength={260}
              className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]">
              <Plus className="w-4 h-4" /> Add vision
            </button>
          </form>

          <div className="space-y-3">
            {manifestation.visionStatements.map((st, idx) => (
              <div key={idx} className="theme-card p-5 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono-num text-xs" style={{ color: 'var(--accent)' }}>
                    0{idx + 1}
                  </span>
                  <p className="mt-1 text-base leading-relaxed" style={{ color: 'var(--text)' }}>
                    {st}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...manifestation,
                      visionStatements: manifestation.visionStatements.filter((_, i) => i !== idx),
                    })
                  }
                  className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer shrink-0"
                  aria-label="Delete vision statement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'gratitude' && (
        <div className="space-y-5">
          <form onSubmit={handleAddGratitude} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newGrat}
              onChange={(e) => setNewGrat(e.target.value)}
              placeholder="What feels warm or good in your life today?"
              maxLength={220}
              className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]">
              <Plus className="w-4 h-4" /> Save
            </button>
          </form>

          <div className="divide-y theme-card px-5" style={{ borderColor: 'var(--border)' }}>
            {manifestation.gratitude.map((g) => (
              <div key={g.id} className="py-3.5 flex items-center justify-between gap-4" style={{ borderColor: 'var(--border)' }}>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base" style={{ color: 'var(--text)' }}>{g.text}</p>
                  <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>{g.date}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...manifestation,
                      gratitude: manifestation.gratitude.filter((item) => item.id !== g.id),
                    })
                  }
                  className="w-8 h-8 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer shrink-0"
                  aria-label="Delete gratitude note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'letter' && (
        <div className="theme-card p-6 sm:p-8 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
              My 2027 Letter
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Saves automatically as you write</span>
          </div>
          <textarea
            rows={12}
            value={manifestation.letter2027}
            onChange={(e) => onChange({ ...manifestation, letter2027: e.target.value })}
            placeholder="Dear Future Me..."
            className="theme-input w-full p-5 font-heading text-base leading-relaxed"
          />
        </div>
      )}
    </div>
  );
}
