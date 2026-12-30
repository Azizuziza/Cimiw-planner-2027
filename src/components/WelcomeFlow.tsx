import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { THEME_LIST } from '../data/themes';
import type { ThemeId } from '../types/app';
import { CimiwAvatar } from './CimiwAvatar';

interface WelcomeFlowProps {
  initialNickname: string;
  initialTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onContinueGuest: (nickname: string, theme: ThemeId) => void;
  onGoogleSignIn: (nickname: string, theme: ThemeId) => Promise<void>;
  authError: string | null;
}

function ThemeMiniPreview({ id, active }: { id: ThemeId; active: boolean }) {
  const t = THEME_LIST.find((x) => x.id === id)!;
  return (
    <div
      className="relative h-20 w-full overflow-hidden border transition-transform"
      style={{
        backgroundColor: t.previewBg,
        borderColor: active ? t.previewAccent : 'rgba(0,0,0,0.08)',
        borderRadius: id === 'cute' || id === 'pastel' ? 14 : id === 'feminine' ? 8 : 3,
      }}
    >
      {id === 'feminine' && (
        <div className="flex h-full items-stretch p-1.5">
          <div className="w-2.5 flex flex-col justify-center gap-1 pr-0.5">
            <span className="h-2.5 rounded-l-sm" style={{ backgroundColor: '#B86F7A' }} />
            <span className="h-2.5 rounded-l-sm" style={{ backgroundColor: '#D6A1A8' }} />
            <span className="h-2.5 rounded-l-sm" style={{ backgroundColor: '#E5CFD1' }} />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1 rounded bg-[#FFFBF7] p-1.5 border border-[#E5CFD1]">
            <div className="rounded-sm bg-[#F3DEE1]/70" />
            <div className="flex flex-col justify-center gap-1">
              <div className="h-1.5 w-3/4 rounded bg-[#B86F7A]/60" />
              <div className="h-1 w-full rounded bg-[#D8C1C3]" />
              <div className="h-1 w-2/3 rounded bg-[#D8C1C3]" />
            </div>
          </div>
        </div>
      )}

      {id === 'cute' && (
        <div className="flex h-full flex-col justify-between p-2">
          <div className="grid grid-cols-3 gap-1.5 flex-1">
            <div className="rounded-xl bg-[#EFE7FF]" />
            <div className="rounded-xl bg-[#FFEFA8]" />
            <div className="rounded-xl bg-[#FFDDF0]" />
          </div>
          <div className="mt-1.5 mx-auto flex gap-2 rounded-full bg-white px-3 py-1 border border-[#E2D5FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8F6CD8]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#D8C9FA]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#D8C9FA]" />
          </div>
        </div>
      )}

      {id === 'elegant' && (
        <div className="flex h-full flex-col p-2">
          <div className="flex items-center justify-between border-b border-[#D5DDD6] pb-1">
            <span className="h-1.5 w-8 bg-[#1F2621]" />
            <div className="flex gap-1.5">
              <span className="h-1 w-3 bg-[#556B5B]" />
              <span className="h-1 w-3 bg-[#A7B2A8]" />
              <span className="h-1 w-3 bg-[#A7B2A8]" />
            </div>
          </div>
          <div className="mt-1.5 grid flex-1 grid-cols-3 gap-1.5">
            <div className="col-span-2 bg-[#E5ECE6]" />
            <div className="flex flex-col gap-1 justify-end">
              <div className="h-1 w-full bg-[#556B5B]/50" />
              <div className="h-1 w-4/5 bg-[#BFC9C0]" />
              <div className="h-6 bg-[#ECEFE8]" />
            </div>
          </div>
        </div>
      )}

      {id === 'luxury' && (
        <div className="flex h-full">
          <div className="w-4 border-r border-[#D4AF6A]/30 bg-[#1A1120] p-1 flex flex-col gap-1.5 items-center justify-center">
            <span className="h-1 w-2 bg-[#D4AF6A]" />
            <span className="h-1 w-2 bg-[#6A573B]" />
            <span className="h-1 w-2 bg-[#6A573B]" />
          </div>
          <div className="flex flex-1 items-center justify-center p-2">
            <div className="h-full w-3/4 border border-[#D4AF6A] bg-[#211728] flex flex-col items-center justify-center gap-1">
              <span className="h-1 w-8 bg-[#D4AF6A]" />
              <span className="h-1 w-5 bg-[#8E7697]" />
            </div>
          </div>
        </div>
      )}

      {id === 'pastel' && (
        <div className="relative h-full p-2">
          <div className="absolute left-2 top-2 h-8 w-11 rounded-2xl bg-white/95 border border-[#CEE4F3]" />
          <div className="absolute right-3 top-4 h-7 w-10 rounded-2xl bg-[#FCE4D8]/90 border border-[#F2D3C4]" />
          <div className="absolute left-7 bottom-2 h-6 w-12 rounded-2xl bg-[#DFF4EA]/95 border border-[#CBE8DA]" />
          <span
            className="absolute bottom-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full"
            style={{ backgroundColor: '#5C98BF' }}
          />
        </div>
      )}
    </div>
  );
}

export function WelcomeFlow({
  initialNickname,
  initialTheme,
  onSelectTheme,
  onContinueGuest,
  onGoogleSignIn,
  authError,
}: WelcomeFlowProps) {
  const [nickname, setNickname] = useState(initialNickname || '');
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(initialTheme);
  const [busyGoogle, setBusyGoogle] = useState(false);
  const [nickHint, setNickHint] = useState('');

  const handleThemePick = (id: ThemeId) => {
    setSelectedTheme(id);
    onSelectTheme(id);
  };

  const resolveNick = () => nickname.trim() || 'Dreamer';

  const handleGuest = () => {
    if (!nickname.trim()) {
      setNickHint('We will greet you as Dreamer — you can change it anytime in Settings.');
    }
    onContinueGuest(resolveNick(), selectedTheme);
  };

  const handleGoogle = async () => {
    setBusyGoogle(true);
    try {
      await onGoogleSignIn(resolveNick(), selectedTheme);
    } finally {
      setBusyGoogle(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-5xl theme-stage-enter">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Cimiw & Intro */}
          <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start">
            <div className="mb-5">
              <CimiwAvatar theme={selectedTheme} size="xl" wave />
            </div>

            <p className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--accent)' }}>
              Welcome to your 2027 space
            </p>
            <h1
              className="mt-2 text-4xl sm:text-5xl leading-[1.08] font-display text-balance"
              style={{ color: 'var(--text)' }}
            >
              Design Your 2027
            </h1>
            <p className="mt-2 font-heading text-lg sm:text-xl italic" style={{ color: 'var(--text-muted)' }}>
              Dreamboard &amp; Planner — Dream it. Plan it. Live it.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Meet Cimiw, your cozy calico companion. Choose the atmosphere that feels like home, create your
              nickname, and start shaping 2027 softly and intentionally.
            </p>

            {/* Nickname + Auth Controls */}
            <div className="mt-6 w-full max-w-md space-y-3 text-left">
              <label htmlFor="welcome-nickname" className="block text-sm font-medium" style={{ color: 'var(--text)' }}>
                Create your nickname
              </label>
              <input
                id="welcome-nickname"
                type="text"
                maxLength={40}
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setNickHint('');
                }}
                placeholder="e.g. Aziza, Luna, Maya"
                className="theme-input w-full px-4 py-3 text-base"
              />
              {nickHint && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {nickHint}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={busyGoogle}
                  className="theme-btn-primary min-h-[46px] flex-1 px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {busyGoogle ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1H12v2.9h5.35c-.23 1.4-1.6 4.1-5.35 4.1a6.1 6.1 0 1 1 0-12.2c1.74 0 2.9.74 3.57 1.38l2.43-2.34C16.45 3.5 14.43 2.6 12 2.6a9.4 9.4 0 1 0 0 18.8c5.43 0 9.03-3.82 9.03-9.2 0-.62-.07-1.08-.18-1.1Z"
                      />
                    </svg>
                  )}
                  Sign in with Google
                </button>
                <button
                  type="button"
                  onClick={handleGuest}
                  className="theme-btn-secondary min-h-[46px] flex-1 px-5 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
                >
                  Continue as guest
                </button>
              </div>
              {authError && (
                <p className="text-xs text-rose-600" role="alert">
                  {authError}
                </p>
              )}
            </div>
          </div>

          {/* Right: 5 Theme Picker with miniature layout previews */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
                Choose your world
              </h2>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Switch anytime — your data stays safe
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {THEME_LIST.map((t) => {
                const isActive = selectedTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleThemePick(t.id)}
                    className={`theme-card text-left p-3.5 transition-all cursor-pointer ${
                      t.id === 'pastel' ? 'sm:col-span-2' : ''
                    }`}
                    style={{
                      borderColor: isActive ? t.previewAccent : 'var(--border)',
                      boxShadow: isActive ? `0 0 0 2px ${t.previewAccent}` : 'var(--shadow)',
                    }}
                  >
                    <ThemeMiniPreview id={t.id} active={isActive} />
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                          <span className="truncate">{t.name}</span>
                          <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                            · {t.subtitle}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {t.moodLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        {isActive && (
                          <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full"
                            style={{ backgroundColor: t.previewAccent, color: '#fff' }}
                            aria-label="Selected theme"
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-10 pt-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        © 2027 by azizuziza
      </footer>
    </div>
  );
}
