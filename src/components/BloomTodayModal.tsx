import { useMemo, useState } from 'react';
import { Cloud, Download, Heart, Moon, Smile, Sun, Waves, X } from 'lucide-react';
import { BLOOM_CARDS, MOOD_OPTIONS, pickNextBloomCard } from '../data/affirmations';
import { getDailyCimiwPose } from '../data/cimiwPoses';
import { downloadBloomCardImage } from '../lib/exportCanvas';
import { computeGentleStreak, getDaysInMonth, getFirstWeekdayOfMonth, getTodayKey, MONTHS_2027 } from '../lib/format';
import type { BloomState, MoodId, ThemeId } from '../types/app';
import { CimiwAvatar } from './CimiwAvatar';

interface BloomTodayModalProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeId;
  nickname: string;
  bloom: BloomState;
  onUpdateBloom: (next: BloomState) => void;
}

const MOOD_ICONS: Record<MoodId, typeof Sun> = {
  radiant: Sun,
  calm: Waves,
  happy: Smile,
  tired: Moon,
  sad: Cloud,
};

export function BloomTodayModal({
  open,
  onClose,
  theme,
  nickname,
  bloom,
  onUpdateBloom,
}: BloomTodayModalProps) {
  const todayKey = getTodayKey();
  const existingToday = bloom.checkIns[todayKey];

  const [step, setStep] = useState<1 | 2 | 3>(existingToday ? 3 : 1);
  const [selectedMood, setSelectedMood] = useState<MoodId>(existingToday?.mood || 'calm');
  const [revealedCardId, setRevealedCardId] = useState<number | null>(existingToday?.cardId ?? null);
  const [isFlipped, setIsFlipped] = useState<boolean>(Boolean(existingToday));
  const [kindThing, setKindThing] = useState<string>(existingToday?.kindThing || '');
  const [showFavorites, setShowFavorites] = useState(false);

  const streak = useMemo(() => computeGentleStreak(bloom.checkIns), [bloom.checkIns]);
  const dailyPose = useMemo(() => getDailyCimiwPose(), [todayKey]);

  if (!open) return null;

  const activeCard = revealedCardId ? BLOOM_CARDS.find((c) => c.id === revealedCardId) : null;
  const isFavorite = activeCard ? bloom.favoriteCardIds.includes(activeCard.id) : false;
  const moodMeta = MOOD_OPTIONS.find((m) => m.id === selectedMood)!;

  const handleFlipCard = () => {
    if (isFlipped && activeCard) return;
    if (existingToday) {
      setRevealedCardId(existingToday.cardId);
      setIsFlipped(true);
      return;
    }
    const { card, nextShownIds } = pickNextBloomCard(bloom.shownCardIds);
    setRevealedCardId(card.id);
    setIsFlipped(true);
    onUpdateBloom({
      ...bloom,
      shownCardIds: nextShownIds,
      checkIns: {
        ...bloom.checkIns,
        [todayKey]: {
          date: todayKey,
          mood: selectedMood,
          cardId: card.id,
          kindThing: kindThing.trim(),
          completedAt: new Date().toISOString(),
        },
      },
    });
  };

  const handleToggleFavorite = (cardId: number) => {
    const exists = bloom.favoriteCardIds.includes(cardId);
    const nextFavs = exists
      ? bloom.favoriteCardIds.filter((id) => id !== cardId)
      : [...bloom.favoriteCardIds, cardId];
    onUpdateBloom({ ...bloom, favoriteCardIds: nextFavs });
  };

  const handleSaveKindThing = () => {
    const cardId = revealedCardId ?? existingToday?.cardId;
    if (!cardId) return;
    onUpdateBloom({
      ...bloom,
      checkIns: {
        ...bloom.checkIns,
        [todayKey]: {
          date: todayKey,
          mood: selectedMood,
          cardId,
          kindThing: kindThing.trim(),
          completedAt: existingToday?.completedAt || new Date().toISOString(),
        },
      },
    });
    onClose();
  };

  // Monthly mood calendar for current month
  const now = new Date();
  const calYear = now.getFullYear();
  const calMonth = now.getMonth();
  const totalDays = getDaysInMonth(calYear, calMonth);
  const firstDay = getFirstWeekdayOfMonth(calYear, calMonth);
  const favoriteCards = BLOOM_CARDS.filter((c) => bloom.favoriteCardIds.includes(c.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bloom-title"
      onClick={onClose}
    >
      <div
        className="theme-card w-full max-w-2xl p-5 sm:p-7 my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h2 id="bloom-title" className="font-display text-3xl sm:text-4xl leading-tight" style={{ color: 'var(--text)' }}>
              Bloom Today
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {streak > 0
                ? `${streak} ${streak === 1 ? 'day' : 'days'} checking in gently with yourself`
                : 'A calm daily moment, just for you'}
              {' · '}
              {bloom.shownCardIds.length}/{BLOOM_CARDS.length} cards drawn
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFavorites((v) => !v)}
              className="theme-btn-secondary px-3 py-1.5 text-xs font-medium cursor-pointer min-h-[38px]"
            >
              {showFavorites ? 'Back' : `Saved (${favoriteCards.length})`}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full cursor-pointer hover:bg-black/5"
              style={{ color: 'var(--text)' }}
              aria-label="Close Bloom Today"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {showFavorites ? (
          <div className="pt-5 space-y-3">
            <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Favorite Affirmation Cards
            </h3>
            {favoriteCards.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
                Tap the heart on any daily card to keep it here for whenever you need a soft reminder.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {favoriteCards.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 border flex flex-col justify-between gap-3"
                    style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-card)', backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div>
                      <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                        {c.pillar}
                      </span>
                      <p className="mt-1 font-heading italic text-base leading-snug" style={{ color: 'var(--text)' }}>
                        “{c.text}”
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => downloadBloomCardImage(c, theme)}
                        className="text-xs inline-flex items-center gap-1 cursor-pointer hover:underline"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Download className="w-3.5 h-3.5" /> Save image
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(c.id)}
                        className="text-xs cursor-pointer"
                        style={{ color: 'var(--accent)' }}
                        aria-label="Remove favorite"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="pt-5 space-y-6">
            {/* Step switcher */}
            <div className="grid grid-cols-3 gap-2">
              {([
                [1, '1. Mood'],
                [2, '2. Card'],
                [3, '3. Kindness'],
              ] as const).map(([n, label]) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    if (n === 3 && !isFlipped) return;
                    setStep(n);
                  }}
                  className="py-2 text-xs sm:text-sm font-medium border cursor-pointer transition-colors"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    borderColor: step === n ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: step === n ? 'var(--accent-soft)' : 'transparent',
                    color: 'var(--text)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* STEP 1: Mood + Daily Cimiw Pose Greeting */}
            {step === 1 && (
              <div className="space-y-5">
                <div
                  className="flex flex-col sm:flex-row items-center gap-4 p-4 border text-center sm:text-left"
                  style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-card)', backgroundColor: 'var(--bg-subtle)' }}
                >
                  <CimiwAvatar theme={theme} size="lg" pose={dailyPose.id} />
                  <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                      Today&apos;s pose · {dailyPose.poseNote}
                    </span>
                    <p className="font-heading text-base sm:text-lg leading-snug" style={{ color: 'var(--text)' }}>
                      “{dailyPose.greeting}”
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
                    How are you feeling today, {nickname}?
                  </h3>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {MOOD_OPTIONS.map((m) => {
                      const Icon = MOOD_ICONS[m.id];
                      const active = selectedMood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedMood(m.id);
                            if (existingToday) {
                              onUpdateBloom({
                                ...bloom,
                                checkIns: {
                                  ...bloom.checkIns,
                                  [todayKey]: { ...existingToday, mood: m.id },
                                },
                              });
                            }
                          }}
                          className="flex flex-col items-center gap-1.5 py-3.5 px-2 border cursor-pointer transition-transform active:scale-95 min-h-[76px]"
                          style={{
                            borderRadius: 'var(--radius-btn)',
                            borderColor: active ? 'var(--accent)' : 'var(--border)',
                            backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-elevated)',
                            color: 'var(--text)',
                          }}
                        >
                          <Icon className="w-5 h-5" style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }} />
                          <span className="text-xs font-semibold">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cimiw warm mood response */}
                <div
                  className="flex items-center gap-4 p-4 border"
                  style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-card)', backgroundColor: 'var(--bg-subtle)' }}
                >
                  <CimiwAvatar theme={theme} size="md" pose={dailyPose.id} />
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                    <span className="font-semibold">Cimiw:</span> {moodMeta.cimiwReply}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="theme-btn-primary px-6 py-2.5 text-sm font-semibold cursor-pointer min-h-[44px]"
                  >
                    Draw today&apos;s card
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Flip Affirmation Card */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                  {isFlipped
                    ? 'Here is your message for today. Save it or keep it close.'
                    : 'Take one quiet breath, then tap the card below to reveal today’s affirmation.'}
                </p>

                <div className="flip-scene mx-auto max-w-sm">
                  <div className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}>
                    {/* Face-down card */}
                    <button
                      type="button"
                      onClick={handleFlipCard}
                      className="flip-face w-full h-full flex flex-col items-center justify-center p-8 border-2 cursor-pointer text-center"
                      style={{
                        borderRadius: 'var(--radius-card)',
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--text)',
                      }}
                    >
                      <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-4" style={{ borderColor: 'var(--accent)' }}>
                        <Heart className="w-7 h-7" style={{ color: 'var(--accent)' }} />
                      </div>
                      <span className="font-heading text-2xl font-semibold">Tap to flip</span>
                      <span className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        One card per day · No repeats until all {BLOOM_CARDS.length} are shown
                      </span>
                    </button>

                    {/* Revealed card */}
                    <div
                      className="flip-face flip-face-back w-full h-full flex flex-col items-center justify-between p-7 border-2 text-center"
                      style={{
                        borderRadius: 'var(--radius-card)',
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--surface-elevated)',
                        color: 'var(--text)',
                      }}
                    >
                      <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--accent)' }}>
                        {activeCard?.pillar || 'Bloom Today'}
                      </span>
                      <p className="font-heading italic text-2xl leading-snug text-balance my-4">
                        “{activeCard?.text}”
                      </p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => activeCard && handleToggleFavorite(activeCard.id)}
                          className="theme-btn-secondary px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer min-h-[38px]"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} style={{ color: 'var(--accent)' }} />
                          {isFavorite ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => activeCard && downloadBloomCardImage(activeCard, theme, kindThing)}
                          className="theme-btn-secondary px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer min-h-[38px]"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {isFlipped && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="theme-btn-primary px-6 py-2.5 text-sm font-semibold cursor-pointer min-h-[44px]"
                    >
                      Continue to kindness note
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: One kind thing + monthly mood calendar */}
            {step === 3 && (
              <div className="space-y-5">
                {activeCard && (
                  <div
                    className="p-4 border text-center"
                    style={{ borderColor: 'var(--border)', borderRadius: 'var(--radius-card)', backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <p className="font-heading italic text-lg" style={{ color: 'var(--text)' }}>
                      “{activeCard.text}”
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <span>{activeCard.pillar}</span>
                      <button
                        type="button"
                        onClick={() => downloadBloomCardImage(activeCard, theme, kindThing)}
                        className="inline-flex items-center gap-1 cursor-pointer hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" /> Download card
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="kind-thing-input" className="block font-heading text-lg font-semibold mb-1.5" style={{ color: 'var(--text)' }}>
                    One kind thing I will do for myself today
                  </label>
                  <textarea
                    id="kind-thing-input"
                    rows={3}
                    maxLength={240}
                    value={kindThing}
                    onChange={(e) => setKindThing(e.target.value)}
                    placeholder="e.g. Enjoy my afternoon tea away from screens, take a slow 15-minute walk..."
                    className="theme-input w-full px-4 py-3 text-sm"
                  />
                </div>

                {/* Gentle monthly mood calendar */}
                <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-baseline justify-between mb-2">
                    <h4 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      {MONTHS_2027[calMonth]} {calYear} Mood Calendar
                    </h4>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Come back whenever you can — no pressure
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span key={i} className="py-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                        {d}
                      </span>
                    ))}
                    {Array.from({ length: firstDay }).map((_, i) => (
                      <span key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: totalDays }).map((_, i) => {
                      const dayNum = i + 1;
                      const key = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                      const entry = bloom.checkIns[key];
                      const moodObj = entry ? MOOD_OPTIONS.find((m) => m.id === entry.mood) : null;
                      return (
                        <div
                          key={key}
                          title={entry ? `${moodObj?.label}: ${entry.kindThing || 'Checked in'}` : 'No check-in'}
                          className="h-7 rounded flex items-center justify-center font-mono-num text-[11px]"
                          style={{
                            backgroundColor: moodObj ? moodObj.accentBg : 'transparent',
                            color: moodObj ? '#2A2226' : 'var(--text-muted)',
                            border: key === todayKey ? '1.5px solid var(--accent)' : '1px solid transparent',
                          }}
                        >
                          {dayNum}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="theme-btn-secondary px-4 py-2.5 text-sm font-medium cursor-pointer min-h-[44px]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveKindThing}
                    className="theme-btn-primary px-6 py-2.5 text-sm font-semibold cursor-pointer min-h-[44px]"
                  >
                    Save check-in
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
