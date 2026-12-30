import type { AffirmationCard, MoodId } from '../types/app';

export const BLOOM_CARDS: AffirmationCard[] = [
  // Sample cards 1–7 from user prompt
  { id: 1, text: 'I am soft and strong at the same time.', pillar: 'Softness' },
  { id: 2, text: 'I welcome good things with an open heart.', pillar: 'Receiving' },
  { id: 3, text: 'My calm is my power.', pillar: 'Calm' },
  { id: 4, text: 'I deserve the care I give to others.', pillar: 'Self-Love' },
  { id: 5, text: 'I bloom at my own pace.', pillar: 'Softness' },
  { id: 6, text: 'I speak to myself with kindness.', pillar: 'Self-Love' },
  { id: 7, text: 'Rest is part of my growth.', pillar: 'Calm' },

  // Softness
  { id: 8, text: 'Gentleness is not weakness; it is quiet mastery.', pillar: 'Softness' },
  { id: 9, text: 'I release the urge to rush what is meant to unfold softly.', pillar: 'Softness' },
  { id: 10, text: 'I give myself permission to move through today with ease.', pillar: 'Softness' },
  { id: 11, text: 'My tenderness makes the world around me warmer.', pillar: 'Softness' },
  { id: 12, text: 'I can be deeply graceful while holding firm boundaries.', pillar: 'Softness' },
  { id: 13, text: 'Soft mornings set the rhythm for my entire day.', pillar: 'Softness' },
  { id: 14, text: 'I choose warmth over harshness in how I treat my heart.', pillar: 'Softness' },
  { id: 15, text: 'I let beauty live in the ordinary moments of my life.', pillar: 'Softness' },
  { id: 16, text: 'My softness draws aligned, respectful energy toward me.', pillar: 'Softness' },
  { id: 17, text: 'I exhale tension and welcome an easier way of being.', pillar: 'Softness' },
  { id: 18, text: 'Grace meets me in every room I walk into.', pillar: 'Softness' },

  // Self-Love
  { id: 19, text: 'I am worthy of love on both my radiant and quiet days.', pillar: 'Self-Love' },
  { id: 20, text: 'I honor my body by listening to what it truly needs.', pillar: 'Self-Love' },
  { id: 21, text: 'I celebrate how far I have come, not only how far is left.', pillar: 'Self-Love' },
  { id: 22, text: 'My feelings are valid messengers, never inconveniences.', pillar: 'Self-Love' },
  { id: 23, text: 'I am allowed to outgrow versions of myself with gratitude.', pillar: 'Self-Love' },
  { id: 24, text: 'Taking care of myself is how I keep my light steady.', pillar: 'Self-Love' },
  { id: 25, text: 'I forgive myself gently for what I did not know before.', pillar: 'Self-Love' },
  { id: 26, text: 'I am my own safe place to land at the end of the day.', pillar: 'Self-Love' },
  { id: 27, text: 'My worth does not rise and fall with my productivity.', pillar: 'Self-Love' },
  { id: 28, text: 'I cherish the small rituals that make me feel whole.', pillar: 'Self-Love' },
  { id: 29, text: 'I am enough, exactly as I arrive in this moment.', pillar: 'Self-Love' },
  { id: 30, text: 'Self-respect is my sweetest daily love letter.', pillar: 'Self-Love' },

  // Confidence
  { id: 31, text: 'I trust the quiet wisdom of my own intuition.', pillar: 'Confidence' },
  { id: 32, text: 'My voice deserves space, clarity, and thoughtful attention.', pillar: 'Confidence' },
  { id: 33, text: 'I walk toward my 2027 dreams with steady self-belief.', pillar: 'Confidence' },
  { id: 34, text: 'I do not need to shrink myself to be loved or accepted.', pillar: 'Confidence' },
  { id: 35, text: 'I am capable of creating a life that feels like home.', pillar: 'Confidence' },
  { id: 36, text: 'Every small brave choice builds lasting trust in myself.', pillar: 'Confidence' },
  { id: 37, text: 'I carry poise and curiosity into unfamiliar chapters.', pillar: 'Confidence' },
  { id: 38, text: 'My presence alone brings calm, value, and warmth.', pillar: 'Confidence' },
  { id: 39, text: 'I honor my standards without feeling guilty for having them.', pillar: 'Confidence' },
  { id: 40, text: 'I learn quickly, adapt gracefully, and keep blooming.', pillar: 'Confidence' },
  { id: 41, text: 'I am the author of my pace, my choices, and my joy.', pillar: 'Confidence' },
  { id: 42, text: 'Confidence grows softly every time I keep a promise to myself.', pillar: 'Confidence' },

  // Calm
  { id: 43, text: 'I choose peace over proving a point that drains me.', pillar: 'Calm' },
  { id: 44, text: 'Everything meant for me arrives in unhurried alignment.', pillar: 'Calm' },
  { id: 45, text: 'One quiet breath is enough to reset my whole afternoon.', pillar: 'Calm' },
  { id: 46, text: 'I release what is outside my hands and tend to my serenity.', pillar: 'Calm' },
  { id: 47, text: 'Stillness restores clarity faster than worry ever could.', pillar: 'Calm' },
  { id: 48, text: 'I move at the speed of clarity, never panic.', pillar: 'Calm' },
  { id: 49, text: 'My nervous system deserves softness, warmth, and slow evenings.', pillar: 'Calm' },
  { id: 50, text: 'I protect my peace like a treasured garden.', pillar: 'Calm' },
  { id: 51, text: 'Today holds enough time for what truly matters.', pillar: 'Calm' },
  { id: 52, text: 'I can pause, sip something warm, and begin again gently.', pillar: 'Calm' },
  { id: 53, text: 'Letting go of perfection makes room for genuine joy.', pillar: 'Calm' },

  // Receiving
  { id: 54, text: 'I am open to receiving support without feeling indebted.', pillar: 'Receiving' },
  { id: 55, text: 'Abundance flows easily into my life and stays gracefully.', pillar: 'Receiving' },
  { id: 56, text: 'I allow kindness, compliments, and ease to reach my heart.', pillar: 'Receiving' },
  { id: 57, text: 'I do not have to earn every blessing through exhaustion.', pillar: 'Receiving' },
  { id: 58, text: 'My hands are open to receive joy, clarity, and prosperity.', pillar: 'Receiving' },
  { id: 59, text: 'Wonderful opportunities recognize me when I am rested.', pillar: 'Receiving' },
  { id: 60, text: 'I welcome healthy love that feels steady, kind, and mutual.', pillar: 'Receiving' },
  { id: 61, text: 'I say thank you and let good things linger a little longer.', pillar: 'Receiving' },
  { id: 62, text: 'My life has plenty of room for delight, ease, and sweet surprises.', pillar: 'Receiving' },
  { id: 63, text: 'I attract work that values my gifts and respects my peace.', pillar: 'Receiving' },
  { id: 64, text: 'I receive today as a gentle gift waiting to be unwrapped.', pillar: 'Receiving' },
];

export const MOOD_OPTIONS: {
  id: MoodId;
  label: string;
  symbol: string;
  cimiwReply: string;
  accentBg: string;
}[] = [
  {
    id: 'radiant',
    label: 'Radiant',
    symbol: 'Sun',
    cimiwReply: 'Look at that glow today! Let us savor every golden moment and pour a little of it into your favorite 2027 dream.',
    accentBg: '#F6DFAA',
  },
  {
    id: 'calm',
    label: 'Calm',
    symbol: 'Wave',
    cimiwReply: 'Purr... peaceful energy suits you so beautifully. Protect this gentle rhythm and let today unfold softly.',
    accentBg: '#CDE6E2',
  },
  {
    id: 'happy',
    label: 'Happy',
    symbol: 'Smile',
    cimiwReply: 'My tail is swishing with joy for you! Write down what sparked this smile so future you can feel it again.',
    accentBg: '#F7D5E0',
  },
  {
    id: 'tired',
    label: 'Tired',
    symbol: 'Moon',
    cimiwReply: 'Soft paws today, okay? You have done enough already. Pick just one gentle thing and give yourself real rest.',
    accentBg: '#E1D9F2',
  },
  {
    id: 'sad',
    label: 'Sad',
    symbol: 'Cloud',
    cimiwReply: 'Come curl up right beside me for a quiet minute. Heavy days pass softly, and you never have to carry them alone.',
    accentBg: '#D4E4F4',
  },
];

export function pickNextBloomCard(shownIds: number[]): { card: AffirmationCard; nextShownIds: number[] } {
  const shownSet = new Set(shownIds);
  let available = BLOOM_CARDS.filter((c) => !shownSet.has(c.id));
  let baseShown = shownIds;

  if (available.length === 0) {
    available = [...BLOOM_CARDS];
    baseShown = [];
  }

  const chosen = available[Math.floor(Math.random() * available.length)];
  return {
    card: chosen,
    nextShownIds: [...baseShown, chosen.id],
  };
}
