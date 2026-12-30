import { useRef, useState } from 'react';
import { Check, Download, LogOut, RotateCcw, Upload } from 'lucide-react';
import { THEME_LIST } from '../../data/themes';
import type { AppData, ThemeId } from '../../types/app';

interface SettingsViewProps {
  data: AppData;
  userEmail: string | null;
  onUpdateNickname: (nick: string) => void;
  onSelectTheme: (theme: ThemeId) => void;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onImportBackup: (imported: AppData) => void;
  onResetLocal: () => void;
  authError: string | null;
}

export function SettingsView({
  data,
  userEmail,
  onUpdateNickname,
  onSelectTheme,
  onGoogleSignIn,
  onSignOut,
  onImportBackup,
  onResetLocal,
  authError,
}: SettingsViewProps) {
  const [nick, setNick] = useState(data.settings.nickname);
  const [savedNotice, setSavedNotice] = useState('');
  const [importError, setImportError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveNick = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nick.trim() || 'Dreamer';
    onUpdateNickname(cleaned);
    setSavedNotice('Nickname saved.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `design-your-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError('');
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as AppData;
      if (!parsed || !parsed.settings || !Array.isArray(parsed.dreamboard)) {
        throw new Error('Invalid backup format');
      }
      onImportBackup(parsed);
      setNick(parsed.settings.nickname);
      setSavedNotice('Backup restored successfully.');
      setTimeout(() => setSavedNotice(''), 3000);
    } catch {
      setImportError('That file is not a valid Design Your 2027 backup JSON.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
          Settings
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Personalize your nickname, switch themes anytime without losing data, and back up your planner
        </p>
      </div>

      {/* Nickname & Account */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={handleSaveNick} className="theme-card p-6 space-y-3">
          <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Profile Nickname
          </h2>
          <div className="flex gap-2.5">
            <input
              type="text"
              maxLength={40}
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              className="theme-input flex-1 px-4 py-2.5 text-sm min-h-[44px]"
            />
            <button type="submit" className="theme-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer min-h-[44px]">
              Save
            </button>
          </div>
          {savedNotice && <p className="text-xs" style={{ color: 'var(--accent)' }}>{savedNotice}</p>}
        </form>

        <div className="theme-card p-6 space-y-3">
          <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Account &amp; Cloud Sync
          </h2>
          {userEmail ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{userEmail}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Automatic cloud saving is active</p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="theme-btn-secondary px-4 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Currently saving locally as a guest. Sign in with Google to sync your planner across devices.
              </p>
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="theme-btn-primary px-5 py-2.5 text-sm font-semibold cursor-pointer min-h-[42px]"
              >
                Sign in with Google
              </button>
            </div>
          )}
          {authError && <p className="text-xs text-rose-600" role="alert">{authError}</p>}
        </div>
      </div>

      {/* Theme Switcher */}
      <section className="theme-card p-6 space-y-4">
        <div>
          <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
            Theme &amp; Layout
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Switching themes transforms layout, navigation, typography, and photo frames while keeping all data safe.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_LIST.map((t) => {
            const active = data.settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTheme(t.id)}
                className="text-left p-4 border transition-all cursor-pointer space-y-2"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  borderColor: active ? t.previewAccent : 'var(--border)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-base font-semibold" style={{ color: 'var(--text)' }}>
                    {t.name}
                  </span>
                  {active && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.subtitle} · {t.cimiwLabel}
                </p>
                <div className="flex gap-1.5 pt-1">
                  {t.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-5 h-5 rounded-full border border-black/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="theme-card p-6 space-y-4">
        <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--text)' }}>
          Backup &amp; Restore
        </h2>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            handleImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="theme-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Download className="w-4 h-4" /> Download backup (JSON)
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="theme-btn-secondary px-5 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <Upload className="w-4 h-4" /> Restore from backup
          </button>
          <button
            type="button"
            onClick={onResetLocal}
            className="px-4 py-2.5 text-sm font-medium border border-rose-300 text-rose-600 rounded-lg inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" /> Reset starter data
          </button>
        </div>
        {importError && <p className="text-xs text-rose-600" role="alert">{importError}</p>}
      </section>
    </div>
  );
}
