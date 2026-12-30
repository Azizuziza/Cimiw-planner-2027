import type { CimiwPoseId } from '../types/app';
import { getTodayKey } from '../lib/format';

export interface CimiwPoseMeta {
  id: CimiwPoseId;
  label: string;
  greeting: string;
  poseNote: string;
}

export const CIMIW_POSES: CimiwPoseMeta[] = [
  {
    id: 'stretching',
    label: 'Morning stretch',
    greeting: 'Big biiig stretch! Good morning—let us wake up those 2027 dreams slowly.',
    poseNote: 'Stretching',
  },
  {
    id: 'yawning',
    label: 'Sleepy yawn',
    greeting: 'Meeow-haa... still half asleep, yet already cheering for you today.',
    poseNote: 'Yawning',
  },
  {
    id: 'box',
    label: 'Peeking from a box',
    greeting: 'Peekaboo! Found the coziest cardboard box to supervise your plans from.',
    poseNote: 'Peeking from a box',
  },
  {
    id: 'flower',
    label: 'Holding a flower',
    greeting: 'Picked a soft little bloom for you. Promise me one gentle pause today?',
    poseNote: 'Holding a flower',
  },
  {
    id: 'heart',
    label: 'Hugging a heart',
    greeting: 'Squeezing a giant heart with your name on it—you deserve softness today.',
    poseNote: 'Hugging a heart',
  },
  {
    id: 'cloud',
    label: 'Sleeping on a cloud',
    greeting: 'Drifting on a fluffy cloud right beside you. Unhurried progress counts too.',
    poseNote: 'Sleeping on a cloud',
  },
  {
    id: 'yarn',
    label: 'Playing with yarn',
    greeting: 'Oops, I tangled the yarn again. Good thing you are the organized one of us!',
    poseNote: 'Playing with yarn',
  },
  {
    id: 'bow',
    label: 'Wearing a tiny bow',
    greeting: 'Dressed up with my best tiny bow because today deserves a little main-character energy.',
    poseNote: 'Wearing a tiny bow',
  },
  {
    id: 'tea',
    label: 'Sipping tea',
    greeting: 'Warm cup ready, whiskers cozy. Tell me the tea—how is your heart really feeling?',
    poseNote: 'Sipping tea',
  },
  {
    id: 'kiss',
    label: 'Blowing a kiss',
    greeting: 'Mwah! Catch that tiny paw-kiss for extra confidence and calm luck today.',
    poseNote: 'Blowing a kiss',
  },
  {
    id: 'sunglasses',
    label: 'Tiny sunglasses',
    greeting: 'Future is bright, paws are cool. Let us tackle just the next easy win!',
    poseNote: 'Wearing tiny shades',
  },
  {
    id: 'book',
    label: 'Balancing a book',
    greeting: 'Studying your brilliant 2027 chapter—zero drama, maximum cozy wisdom.',
    poseNote: 'Balancing a book',
  },
  {
    id: 'butterfly',
    label: 'Chasing a butterfly',
    greeting: 'A tiny butterfly stopped by to remind us: transformation happens softly.',
    poseNote: 'Watching a butterfly',
  },
  {
    id: 'starlight',
    label: 'Holding a little star',
    greeting: 'Kept a pocket star safe for you overnight. Ready to sprinkle it on today?',
    poseNote: 'Holding a star',
  },
];

const POSE_STORAGE_KEY = 'cimiw_daily_pose_v1';

interface StoredPoseRecord {
  date: string;
  poseId: CimiwPoseId;
  lastPoseId?: CimiwPoseId;
}

/**
 * Picks today's Cimiw pose and persists it for the day.
 * Guarantees today's pose never repeats the previous day's pose.
 */
export function getDailyCimiwPose(): CimiwPoseMeta {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(POSE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredPoseRecord;
      if (parsed.date === today) {
        const match = CIMIW_POSES.find((p) => p.id === parsed.poseId);
        if (match) return match;
      }
      const excludeId = parsed.poseId;
      const pool = CIMIW_POSES.filter((p) => p.id !== excludeId);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      localStorage.setItem(
        POSE_STORAGE_KEY,
        JSON.stringify({ date: today, poseId: chosen.id, lastPoseId: excludeId }),
      );
      return chosen;
    }
  } catch {
    // fall through
  }

  // First-time deterministic-ish selection
  const dayHash = today.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const chosen = CIMIW_POSES[dayHash % CIMIW_POSES.length];
  try {
    localStorage.setItem(POSE_STORAGE_KEY, JSON.stringify({ date: today, poseId: chosen.id }));
  } catch {
    // ignore quota
  }
  return chosen;
}
