import type { BloomCheckIn } from '../types/app';

export const MONTHS_2027 = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Format integer as Indonesian Rupiah (Rp 12.500.000) */
export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

/** Local YYYY-MM-DD key */
export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Computes countdown to 2027 or progress through 2027 */
export function get2027Progress() {
  const now = new Date();
  const start2027 = new Date(2027, 0, 1).getTime();
  const end2027 = new Date(2028, 0, 1).getTime();
  const t = now.getTime();

  if (t < start2027) {
    const daysLeft = Math.max(0, Math.ceil((start2027 - t) / (1000 * 60 * 60 * 24)));
    return {
      mode: 'countdown' as const,
      daysLeft,
      percent: 0,
      label: daysLeft === 1 ? '1 day until 2027' : `${daysLeft} days until 2027`,
    };
  }
  if (t >= end2027) {
    return {
      mode: 'complete' as const,
      daysLeft: 0,
      percent: 100,
      label: '2027 completed with grace',
    };
  }
  const percent = Math.min(100, Math.max(0, ((t - start2027) / (end2027 - start2027)) * 100));
  const dayOfYear = Math.floor((t - start2027) / (1000 * 60 * 60 * 24)) + 1;
  return {
    mode: 'active' as const,
    daysLeft: 365 - dayOfYear,
    dayOfYear,
    percent: Number(percent.toFixed(1)),
    label: `Day ${dayOfYear} of 365`,
  };
}

/** Gentle streak: counts consecutive check-in days ending today or yesterday, never shaming */
export function computeGentleStreak(checkIns: Record<string, BloomCheckIn>): number {
  const keys = Object.keys(checkIns).sort();
  if (keys.length === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  const todayKey = getTodayKey();
  if (!checkIns[todayKey]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 400; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const day = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${day}`;
    if (checkIns[key]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex, 1).getDay();
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Resize an uploaded image file to keep local storage light and snappy */
export function compressImageFile(file: File, maxDim = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
