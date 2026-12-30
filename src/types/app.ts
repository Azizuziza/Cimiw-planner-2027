export type ThemeId = 'feminine' | 'cute' | 'elegant' | 'luxury' | 'pastel';

export type NavSection =
  | 'dashboard'
  | 'dreamboard'
  | 'calendar'
  | 'manifestation'
  | 'goals'
  | 'todos'
  | 'finance'
  | 'wellness'
  | 'settings';

export type MoodId = 'radiant' | 'calm' | 'happy' | 'tired' | 'sad';

export type DreamCategory =
  | 'Career'
  | 'Travel'
  | 'Home'
  | 'Wellness'
  | 'Style'
  | 'Love'
  | 'Finance'
  | 'Growth';

export interface DreamItem {
  id: string;
  title: string;
  caption: string;
  category: DreamCategory;
  imageUrl?: string;
  /** Optional custom gradient preset for typographic/illustrated dream cards */
  paletteIndex: number;
  size: 'sm' | 'md' | 'lg';
  order: number;
  accentSymbol: 'sun' | 'leaf' | 'star' | 'heart' | 'moon' | 'compass' | 'flower' | 'spark';
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (2027)
  time: string; // HH:mm
  category: 'Personal' | 'Career' | 'Wellness' | 'Celebration' | 'Finance';
  reminder: boolean;
  notes?: string;
}

export interface GoalStep {
  id: string;
  month: number; // 0..11 for Jan..Dec 2027
  title: string;
  done: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  category: DreamCategory;
  why: string;
  targetMonth: number; // 0..11
  steps: GoalStep[];
}

export type TodoScope = 'daily' | 'weekly' | 'monthly';
export type TodoPriority = 'high' | 'medium' | 'low';

export interface TodoItem {
  id: string;
  title: string;
  scope: TodoScope;
  priority: TodoPriority;
  done: boolean;
  dueDate?: string; // YYYY-MM-DD
  createdAt: string;
}

export interface FinanceTx {
  id: string;
  type: 'income' | 'expense';
  amount: number; // Indonesian Rupiah (integer)
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
}

export interface HabitItem {
  id: string;
  name: string;
  category: string;
  completedDates: string[]; // YYYY-MM-DD
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood: MoodId;
}

export interface MonthlyReflection {
  monthKey: string; // e.g. '2027-01'
  wins: string;
  lessons: string;
  lettingGo: string;
  nextMonthIntention: string;
}

export interface GratitudeItem {
  id: string;
  date: string;
  text: string;
}

export interface AffirmationCard {
  id: number;
  text: string;
  pillar: 'Softness' | 'Self-Love' | 'Confidence' | 'Calm' | 'Receiving';
}

export interface BloomCheckIn {
  date: string; // YYYY-MM-DD
  mood: MoodId;
  cardId: number;
  kindThing: string;
  completedAt: string;
}

export interface BloomState {
  shownCardIds: number[];
  favoriteCardIds: number[];
  checkIns: Record<string, BloomCheckIn>; // keyed by YYYY-MM-DD
}

export interface ManifestationState {
  affirmations: string[];
  visionStatements: string[];
  gratitude: GratitudeItem[];
  letter2027: string;
}

export interface FinanceState {
  transactions: FinanceTx[];
  savingsGoals: SavingsGoal[];
}

export interface WellnessState {
  habits: HabitItem[];
  journal: JournalEntry[];
  reflections: Record<string, MonthlyReflection>;
}

export interface UserSettings {
  nickname: string;
  theme: ThemeId;
  hasOnboarded: boolean;
  isGuest: boolean;
}

export interface AppData {
  settings: UserSettings;
  dreamboard: DreamItem[];
  calendar: CalendarEvent[];
  manifestation: ManifestationState;
  goals: GoalItem[];
  todos: TodoItem[];
  finance: FinanceState;
  wellness: WellnessState;
  bloom: BloomState;
}

export type CimiwReactionId = 'purr' | 'head-tilt' | 'wink' | 'paw-wave' | 'roll';

export type CimiwPoseId =
  | 'stretching'
  | 'yawning'
  | 'box'
  | 'flower'
  | 'heart'
  | 'cloud'
  | 'yarn'
  | 'bow'
  | 'tea'
  | 'kiss'
  | 'sunglasses'
  | 'book'
  | 'butterfly'
  | 'starlight';

export interface CimiwProposedAction {
  type: 'add_task' | 'add_event' | 'add_goal' | 'add_expense';
  summary: string;
  task?: {
    title: string;
    scope: TodoScope;
    priority: TodoPriority;
    dueDate?: string;
  };
  event?: {
    title: string;
    date: string;
    time: string;
    category: CalendarEvent['category'];
    reminder: boolean;
    notes?: string;
  };
  goal?: {
    title: string;
    category: DreamCategory;
    why: string;
    targetMonth: number;
  };
  expense?: {
    type: 'income' | 'expense';
    amount: number;
    category: string;
    description: string;
    date: string;
  };
  status?: 'pending' | 'confirmed' | 'cancelled';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  proposedAction?: CimiwProposedAction;
}
