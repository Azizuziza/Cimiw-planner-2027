import type { ThemeId } from '../types/app';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  moodLabel: string;
  cimiwAccessory: string;
  cimiwLabel: string;
  swatches: [string, string, string];
  navStyle: 'ribbon' | 'bottom' | 'topbar' | 'sidebar' | 'radial';
  photoStyle: string;
  previewBg: string;
  previewCard: string;
  previewAccent: string;
  previewText: string;
}

export const THEME_LIST: ThemeMeta[] = [
  {
    id: 'feminine',
    name: 'The Journal',
    subtitle: 'Feminine',
    moodLabel: 'Open-book pages · Ribbon tabs · Scrapbook tape',
    cimiwAccessory: 'ribbon',
    cimiwLabel: 'Cimiw wears a silk rose ribbon',
    swatches: ['#FAF3EE', '#E5CFD1', '#B86F7A'],
    navStyle: 'ribbon',
    photoStyle: 'Taped scrapbook prints',
    previewBg: '#FAF3EE',
    previewCard: '#FFFBF7',
    previewAccent: '#B86F7A',
    previewText: '#3B282A',
  },
  {
    id: 'cute',
    name: 'The Playroom',
    subtitle: 'Cute',
    moodLabel: 'Bubbly tiles · Bottom icon bar · Cloud frames',
    cimiwAccessory: 'yarn',
    cimiwLabel: 'Cimiw holds a lilac yarn ball',
    swatches: ['#FFF9DF', '#E2D5FF', '#8F6CD8'],
    navStyle: 'bottom',
    photoStyle: 'Cloud & heart cutouts',
    previewBg: '#FFF9DF',
    previewCard: '#FFFFFF',
    previewAccent: '#8F6CD8',
    previewText: '#3A2E4D',
  },
  {
    id: 'elegant',
    name: 'The Magazine',
    subtitle: 'Elegant',
    moodLabel: 'Editorial columns · Slim top nav · Asymmetric grid',
    cimiwAccessory: 'pearls',
    cimiwLabel: 'Cimiw wears a pearl collar',
    swatches: ['#F6F6F2', '#D5DDD6', '#556B5B'],
    navStyle: 'topbar',
    photoStyle: 'Asymmetric gallery plates',
    previewBg: '#F6F6F2',
    previewCard: '#FFFFFF',
    previewAccent: '#556B5B',
    previewText: '#1F2621',
  },
  {
    id: 'luxury',
    name: 'The Private Lounge',
    subtitle: 'Luxury',
    moodLabel: 'Dark velvet focus · Slide-out rail · Gold carousel',
    cimiwAccessory: 'crown',
    cimiwLabel: 'Cimiw wears a tiny gold crown',
    swatches: ['#100B14', '#211728', '#D4AF6A'],
    navStyle: 'sidebar',
    photoStyle: 'Gilded museum carousel',
    previewBg: '#100B14',
    previewCard: '#211728',
    previewAccent: '#D4AF6A',
    previewText: '#F6EFE6',
  },
  {
    id: 'pastel',
    name: 'The Dream Sky',
    subtitle: 'Soft Pastel',
    moodLabel: 'Cloud cards · Floating radial menu · Polaroids',
    cimiwAccessory: 'cloud',
    cimiwLabel: 'Cimiw sleeps on a soft cloud',
    swatches: ['#EEF6FC', '#FCE4D8', '#5C98BF'],
    navStyle: 'radial',
    photoStyle: 'Hanging polaroids on string',
    previewBg: '#EEF6FC',
    previewCard: '#FFFFFF',
    previewAccent: '#5C98BF',
    previewText: '#274056',
  },
];

export const THEME_MAP: Record<ThemeId, ThemeMeta> = Object.fromEntries(
  THEME_LIST.map((t) => [t.id, t]),
) as Record<ThemeId, ThemeMeta>;
