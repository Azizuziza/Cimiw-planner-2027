import { useState, type ReactNode } from 'react';
import {
  BookHeart,
  CalendarDays,
  CheckSquare,
  Compass,
  Heart,
  Home,
  Image as ImageIcon,
  Menu,
  Settings,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSection, ThemeId } from '../types/app';
import { THEME_MAP } from '../data/themes';

export const NAV_ITEMS: { id: NavSection; label: string; short: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Today', short: 'Today', icon: Home },
  { id: 'dreamboard', label: 'Dreamboard', short: 'Dreams', icon: ImageIcon },
  { id: 'calendar', label: '2027 Calendar', short: 'Calendar', icon: CalendarDays },
  { id: 'manifestation', label: 'Manifestation', short: 'Vision', icon: BookHeart },
  { id: 'goals', label: 'Goals & Steps', short: 'Goals', icon: Target },
  { id: 'todos', label: 'To-Do List', short: 'Tasks', icon: CheckSquare },
  { id: 'finance', label: 'Finance (IDR)', short: 'Finance', icon: Wallet },
  { id: 'wellness', label: 'Habits & Journal', short: 'Wellness', icon: Heart },
  { id: 'settings', label: 'Settings', short: 'Settings', icon: Settings },
];

interface ThemeShellProps {
  theme: ThemeId;
  active: NavSection;
  onNavigate: (section: NavSection) => void;
  nickname: string;
  onOpenBloom: () => void;
  children: ReactNode;
}

export function ThemeShell({
  theme,
  active,
  onNavigate,
  nickname,
  onOpenBloom,
  children,
}: ThemeShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [radialOpen, setRadialOpen] = useState(false);

  const meta = THEME_MAP[theme];

  const handleNav = (id: NavSection) => {
    onNavigate(id);
    setSidebarOpen(false);
    setRadialOpen(false);
  };

  /* =========================================================
     THEME A: FEMININE — "The Journal" (Open book + Ribbon tabs)
     ========================================================= */
  if (theme === 'feminine') {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="px-4 pt-5 pb-2 sm:px-8">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="font-display text-3xl sm:text-4xl whitespace-nowrap cursor-pointer"
              style={{ color: 'var(--text)' }}
            >
              Design Your 2027
            </button>
            <button
              type="button"
              onClick={onOpenBloom}
              className="theme-btn-primary px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              Bloom Today
            </button>
          </div>
        </header>

        <div className="flex-1 px-3 py-4 sm:px-8">
          <div className="mx-auto max-w-6xl flex flex-col lg:flex-row items-stretch">
            {/* Ribbon bookmark tabs on mobile (horizontal scroll) and desktop (vertical book tabs) */}
            <nav
              aria-label="Journal sections"
              className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:pt-8 lg:w-44 shrink-0 lg:-mr-1 z-10"
            >
              {NAV_ITEMS.map((item) => {
                const isCurrent = active === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-heading whitespace-nowrap shrink-0 cursor-pointer transition-transform ${
                      isCurrent ? 'lg:translate-x-1 shadow-sm font-semibold' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: isCurrent ? 'var(--accent)' : 'var(--accent-soft)',
                      color: isCurrent ? '#FFFFFF' : 'var(--text)',
                      borderRadius: '10px 4px 4px 10px',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.short}</span>
                  </button>
                );
              })}
            </nav>

            {/* Open-book parchment container */}
            <main
              key={`${theme}-${active}`}
              className="relative flex-1 min-w-0 theme-card theme-stage-enter p-5 sm:p-8 lg:p-10 overflow-hidden"
            >
              {/* Delicate floral line art corners */}
              <svg
                viewBox="0 0 80 80"
                className="pointer-events-none absolute top-2 right-2 w-16 h-16 opacity-25"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              >
                <path
                  d="M72 8 C54 10, 42 22, 40 40 C58 38, 70 26, 72 8 Z M40 40 C30 28, 16 28, 10 38 C24 44, 34 46, 40 40 Z M40 40 L22 68"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              {/* Subtle center spine for open-book feel on wide screens */}
              <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 journal-spine opacity-35" />
              <div className="relative z-10">{children}</div>
            </main>
          </div>
        </div>

        <footer className="py-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>{meta.name} · {nickname}&apos;s 2027 · </span>
          <span>© 2027 by azizuziza</span>
        </footer>
      </div>
    );
  }

  /* =========================================================
     THEME B: CUTE — "The Playroom" (Bubbly tiles + Bottom icon nav)
     ========================================================= */
  if (theme === 'cute') {
    const mobilePrimary = NAV_ITEMS.slice(0, 5);
    return (
      <div className="min-h-screen flex flex-col pb-24">
        <header className="px-4 pt-4 pb-2 sm:px-8">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="flex items-center gap-2 font-display text-2xl sm:text-3xl font-bold whitespace-nowrap cursor-pointer"
              style={{ color: 'var(--text)' }}
            >
              <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true">
                <circle cx="8" cy="10" r="3" fill="currentColor" />
                <circle cx="14" cy="7" r="3" fill="currentColor" />
                <circle cx="20" cy="10" r="3" fill="currentColor" />
                <path d="M8 18c0-3.5 3-5.5 6-5.5s6 2 6 5.5c0 3-2.5 5-6 5s-6-2-6-5Z" fill="currentColor" />
              </svg>
              <span>Design Your 2027</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenBloom}
                className="theme-btn-primary px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[42px]"
              >
                Bloom Today
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="theme-btn-secondary w-11 h-11 flex items-center justify-center cursor-pointer"
                aria-label="Open all pages"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main key={`${theme}-${active}`} className="flex-1 mx-auto w-full max-w-6xl px-4 py-4 sm:px-8 theme-stage-enter">
          {children}
        </main>

        <footer className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          © 2027 by azizuziza
        </footer>

        {/* Bottom bubbly navigation bar */}
        <nav
          aria-label="Playroom navigation"
          className="fixed bottom-0 inset-x-0 z-40 pb-safe px-3 pt-2"
          style={{
            backgroundColor: 'rgba(255, 253, 244, 0.94)',
            backdropFilter: 'blur(12px)',
            borderTop: '2px solid var(--border)',
          }}
        >
          <div className="mx-auto max-w-2xl grid grid-cols-5 gap-1">
            {mobilePrimary.map((item) => {
              const Icon = item.icon;
              const isCurrent = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex flex-col items-center justify-center py-1.5 min-h-[50px] rounded-2xl transition-transform cursor-pointer ${
                    isCurrent ? '-translate-y-1 font-bold' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: isCurrent ? 'var(--accent-soft)' : 'transparent',
                    color: isCurrent ? 'var(--accent-strong)' : 'var(--text)',
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] leading-tight mt-0.5 whitespace-nowrap">{item.short}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Full menu drawer for extra sections */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4" onClick={() => setSidebarOpen(false)}>
            <div className="theme-card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-xl font-bold" style={{ color: 'var(--text)' }}>Playroom Menu</h2>
                <button type="button" onClick={() => setSidebarOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer" aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = active === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="flex items-center gap-2.5 p-3 rounded-2xl text-sm font-semibold text-left cursor-pointer border"
                      style={{
                        backgroundColor: isCurrent ? 'var(--accent)' : 'var(--bg-subtle)',
                        color: isCurrent ? '#fff' : 'var(--text)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================
     THEME C: ELEGANT — "The Magazine" (Slim top nav + Editorial columns)
     ========================================================= */
  if (theme === 'elegant') {
    const primaryNav = NAV_ITEMS.slice(0, 5);
    return (
      <div className="min-h-screen flex flex-col">
        <header
          className="sticky top-0 z-30 border-b px-4 sm:px-8"
          style={{
            backgroundColor: 'rgba(246, 246, 242, 0.94)',
            backdropFilter: 'blur(8px)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mx-auto max-w-6xl h-14 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="font-display text-2xl font-medium tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: 'var(--text)' }}
            >
              Design Your 2027
            </button>
            <nav aria-label="Editorial navigation" className="hidden md:flex items-center gap-6 overflow-x-auto">
              {primaryNav.map((item) => {
                const isCurrent = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`py-1 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b transition-colors ${
                      isCurrent ? 'font-medium' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    style={{
                      color: 'var(--text)',
                      borderColor: isCurrent ? 'var(--accent)' : 'transparent',
                    }}
                  >
                    {item.short}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="text-sm opacity-70 hover:opacity-100 whitespace-nowrap shrink-0 cursor-pointer"
                style={{ color: 'var(--text)' }}
              >
                Index
              </button>
            </nav>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenBloom}
                className="theme-btn-primary px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer min-h-[38px]"
              >
                Bloom Today
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden w-10 h-10 flex items-center justify-center cursor-pointer"
                aria-label="Open index menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main key={`${theme}-${active}`} className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10 theme-stage-enter">
          {children}
        </main>

        <footer className="border-t py-6 px-4 text-center text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          © 2027 by azizuziza
        </footer>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-black/30 flex justify-end" onClick={() => setSidebarOpen(false)}>
            <div className="w-full max-w-xs h-full bg-[#F6F6F2] border-l border-[#D5DDD6] p-8 flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between pb-6 border-b border-[#D5DDD6]">
                <span className="font-display text-2xl">Index</span>
                <button type="button" onClick={() => setSidebarOpen(false)} className="w-10 h-10 flex items-center justify-center cursor-pointer" aria-label="Close index">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col divide-y divide-[#D5DDD6]">
                {NAV_ITEMS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className="py-3.5 text-left flex items-baseline justify-between cursor-pointer hover:opacity-70"
                  >
                    <span className="font-heading text-lg">{item.label}</span>
                    <span className="font-mono-num text-xs text-[#58635A]">0{idx + 1}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================
     THEME D: LUXURY — "The Private Lounge" (Dark + Slide-out sidebar)
     ========================================================= */
  if (theme === 'luxury') {
    return (
      <div className="min-h-screen flex flex-col">
        <header
          className="sticky top-0 z-30 border-b px-4 sm:px-8"
          style={{
            backgroundColor: 'rgba(16, 11, 20, 0.9)',
            backdropFilter: 'blur(12px)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mx-auto max-w-6xl h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase cursor-pointer min-h-[44px]"
              style={{ color: 'var(--accent)' }}
              aria-label="Open lounge menu"
            >
              <Menu className="w-5 h-5" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="font-display text-lg sm:text-xl tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer"
              style={{ color: 'var(--text)' }}
            >
              Design Your 2027
            </button>
            <button
              type="button"
              onClick={onOpenBloom}
              className="theme-btn-primary px-4 py-2 text-xs tracking-wider uppercase font-semibold whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              Bloom
            </button>
          </div>
        </header>

        <main key={`${theme}-${active}`} className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12 theme-stage-enter">
          {children}
        </main>

        <footer className="border-t py-6 text-center text-xs tracking-[0.16em] uppercase" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          © 2027 by azizuziza
        </footer>

        {/* Slide-out velvet sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex" onClick={() => setSidebarOpen(false)}>
            <aside
              className="w-80 max-w-[85vw] h-full border-r p-7 flex flex-col justify-between"
              style={{ backgroundColor: '#150E1B', borderColor: 'rgba(212, 175, 106, 0.3)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b" style={{ borderColor: 'rgba(212,175,106,0.22)' }}>
                  <span className="font-display text-base tracking-[0.18em] uppercase" style={{ color: '#D4AF6A' }}>
                    Private Lounge
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="w-10 h-10 flex items-center justify-center cursor-pointer"
                    style={{ color: '#F6EFE6' }}
                    aria-label="Close sidebar"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="mt-6 flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isCurrent = active === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className="flex items-center gap-3 px-4 py-3 text-xs tracking-[0.16em] uppercase text-left cursor-pointer border transition-colors"
                        style={{
                          borderColor: isCurrent ? '#D4AF6A' : 'transparent',
                          backgroundColor: isCurrent ? 'rgba(212, 175, 106, 0.14)' : 'transparent',
                          color: isCurrent ? '#E4C585' : '#EDE4D7',
                        }}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <p className="text-xs tracking-wider" style={{ color: '#C2B1C7' }}>
                Signed in as {nickname}
              </p>
            </aside>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================
     THEME E: SOFT PASTEL — "The Dream Sky" (Floating cards + Radial menu)
     ========================================================= */
  return (
    <div className="min-h-screen flex flex-col pb-24">
      <header className="px-4 pt-5 pb-2 sm:px-8">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="font-display text-2xl sm:text-3xl font-bold whitespace-nowrap cursor-pointer"
            style={{ color: 'var(--text)' }}
          >
            Design Your 2027
          </button>
          <button
            type="button"
            onClick={onOpenBloom}
            className="theme-btn-primary px-5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[42px] shadow-sm"
          >
            Bloom Today
          </button>
        </div>
      </header>

      <main key={`${theme}-${active}`} className="flex-1 mx-auto w-full max-w-6xl px-4 py-4 sm:px-8 theme-stage-enter">
        {children}
      </main>

      <footer className="py-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        © 2027 by azizuziza
      </footer>

      {/* Floating radial menu button (bottom center-left so Cimiw owns bottom-right) */}
      <div className="fixed bottom-5 left-5 z-40">
        {radialOpen && (
          <div className="fixed inset-0 bg-[#274056]/20 backdrop-blur-[2px]" onClick={() => setRadialOpen(false)} />
        )}
        <div className="relative">
          {radialOpen &&
            NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              // Fan items cleanly in a vertical-arc cluster on mobile & desktop so nothing clips off-screen
              const angle = (idx / (NAV_ITEMS.length - 1)) * 90;
              const rad = (angle * Math.PI) / 180;
              const radius = idx % 2 === 0 ? 116 : 186;
              const tx = Math.round(Math.cos(rad) * radius);
              const ty = -Math.round(Math.sin(rad) * radius) - 18;
              const isCurrent = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  style={{
                    transform: `translate(${tx}px, ${ty}px)`,
                    backgroundColor: isCurrent ? 'var(--accent)' : '#FFFFFF',
                    color: isCurrent ? '#FFFFFF' : 'var(--text)',
                    borderColor: 'var(--border)',
                  }}
                  className="absolute bottom-0 left-0 z-10 flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-md whitespace-nowrap cursor-pointer transition-transform hover:scale-105"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.short}</span>
                </button>
              );
            })}
          <button
            type="button"
            onClick={() => setRadialOpen((v) => !v)}
            className="relative z-20 flex h-14 w-14 items-center justify-center rounded-full shadow-lg cursor-pointer transition-transform hover:scale-105"
            style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
            aria-label={radialOpen ? 'Close navigation menu' : 'Open floating menu'}
          >
            {radialOpen ? <X className="w-6 h-6" /> : <Compass className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
}
