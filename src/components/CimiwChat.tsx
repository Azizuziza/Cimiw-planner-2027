import { useEffect, useRef, useState } from 'react';
import { Check, MessageCircle, Send, Volume2, VolumeX, X } from 'lucide-react';
import { buildEmptyCheckMessage, buildGroundedContext, buildLocalRecap } from '../lib/cimiwAnalytics';
import { isMeowMuted, setMeowMuted } from '../lib/cimiwSound';
import { formatIDR } from '../lib/format';
import type { AppData, ChatMessage, CimiwProposedAction, ThemeId } from '../types/app';
import { CimiwAvatar } from './CimiwAvatar';

interface CimiwChatProps {
  theme: ThemeId;
  data: AppData;
  celebrationMessage: string | null;
  onClearCelebration: () => void;
  onConfirmAction: (action: CimiwProposedAction) => void;
}

const QUICK_ACTIONS = [
  { id: 'daily', label: 'Daily recap' },
  { id: 'weekly', label: 'Weekly recap' },
  { id: 'monthly', label: 'Monthly recap' },
  { id: 'empty', label: "What's empty?" },
];

export function CimiwChat({
  theme,
  data,
  celebrationMessage,
  onClearCelebration,
  onConfirmAction,
}: CimiwChatProps) {
  const nickname = data.settings.nickname;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(() => isMeowMuted());
  const [replyLang, setReplyLang] = useState<'auto' | 'en' | 'id'>('auto');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hey ${nickname}! Cimiw here—fast, cheeky, and actually paying attention. Chat in English or Bahasa Indonesia, add tasks/events/expenses (I will confirm first), or tap a recap above.`,
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'auto' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!celebrationMessage) return;
    const t = setTimeout(onClearCelebration, 4200);
    return () => clearTimeout(t);
  }, [celebrationMessage, onClearCelebration]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMeowMuted(next);
  };

  const handleQuickRecap = (kind: string) => {
    const userLabel =
      kind === 'daily'
        ? 'Give me my daily recap'
        : kind === 'weekly'
          ? 'Give me my weekly recap'
          : kind === 'monthly'
            ? 'Give me my monthly recap'
            : 'Show what is still empty in my planner';

    const replyText =
      kind === 'daily'
        ? buildLocalRecap(data, 'daily')
        : kind === 'weekly'
          ? buildLocalRecap(data, 'weekly')
          : kind === 'monthly'
            ? buildLocalRecap(data, 'monthly')
            : buildEmptyCheckMessage(data);

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: userLabel, timestamp: new Date().toISOString() },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: replyText, timestamp: new Date().toISOString() },
    ]);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, placeholderMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const plannerSnapshot = buildGroundedContext(data);
      const resp = await fetch('/api/cimiw/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          nickname,
          replyLang,
          plannerSnapshot,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!resp.ok || !resp.body) {
        const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
        setError(errJson.error || 'Cimiw could not respond right now. Please try again.');
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamError: string | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';

        for (const block of blocks) {
          const lines = block.split('\n');
          let eventName = 'message';
          let dataLine = '';
          for (const line of lines) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
          }
          if (!dataLine) continue;

          try {
            const payload = JSON.parse(dataLine) as {
              text?: string;
              proposedAction?: CimiwProposedAction;
              error?: string;
            };
            if (eventName === 'delta' && payload.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: m.text + payload.text } : m,
                ),
              );
            } else if (eventName === 'action' && payload.proposedAction) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, proposedAction: payload.proposedAction } : m,
                ),
              );
            } else if (eventName === 'error' && payload.error) {
              streamError = payload.error;
            }
          } catch {
            // ignore partial chunk parse errors
          }
        }
      }

      if (streamError) {
        setError(streamError);
        setMessages((prev) => prev.filter((m) => !(m.id === assistantMsgId && !m.text)));
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError('Unable to reach Cimiw right now. Please check your connection and try again.');
      setMessages((prev) => prev.filter((m) => !(m.id === assistantMsgId && !m.text)));
    } finally {
      setLoading(false);
    }
  };

  const resolveActionStatus = (msgId: string, decision: 'confirmed' | 'cancelled') => {
    const target = messages.find((m) => m.id === msgId);
    if (!target?.proposedAction || target.proposedAction.status !== 'pending') return;

    if (decision === 'confirmed') {
      onConfirmAction(target.proposedAction);
    }

    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === msgId && m.proposedAction
          ? { ...m, proposedAction: { ...m.proposedAction, status: decision } }
          : m,
      ),
      {
        id: `sys-${Date.now()}`,
        role: 'assistant',
        text:
          decision === 'confirmed'
            ? 'Saved! Look at us keeping 2027 crisp and effortless.'
            : 'Dropped it cleanly—tell me if you want to tweak anything.',
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const renderActionDetails = (action: CimiwProposedAction) => {
    if (action.type === 'add_task' && action.task) {
      return `Task (${action.task.scope}, ${action.task.priority} priority): ${action.task.title}`;
    }
    if (action.type === 'add_event' && action.event) {
      return `Event on ${action.event.date} at ${action.event.time} (${action.event.category}): ${action.event.title}`;
    }
    if (action.type === 'add_goal' && action.goal) {
      return `Goal (${action.goal.category}): ${action.goal.title}`;
    }
    if (action.type === 'add_expense' && action.expense) {
      return `${action.expense.type === 'income' ? 'Income' : 'Expense'} ${formatIDR(action.expense.amount)} · ${action.expense.category} (${action.expense.description})`;
    }
    return action.summary;
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {celebrationMessage && !open && (
        <div
          className="theme-card max-w-[240px] px-3.5 py-2.5 text-xs font-medium shadow-md animate-speech-pop"
          style={{ color: 'var(--text)', borderColor: 'var(--accent)' }}
        >
          {celebrationMessage}
        </div>
      )}

      {open && (
        <section
          aria-label="Chat with Cimiw"
          className="theme-card w-[calc(100vw-2.25rem)] sm:w-[390px] h-[510px] max-h-[76vh] flex flex-col overflow-hidden shadow-2xl"
        >
          <div
            className="flex items-center justify-between px-4 py-3 border-b"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <CimiwAvatar theme={theme} size="sm" celebrating={loading} />
              <div>
                <h3 className="font-heading text-base font-semibold leading-tight" style={{ color: 'var(--text)' }}>
                  Cimiw
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Fast smart assistant · EN &amp; ID
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* Quick language toggle: Auto / EN / ID */}
              <div
                className="flex items-center rounded-full border p-0.5 mr-1"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                role="group"
                aria-label="Reply language"
              >
                {(['auto', 'en', 'id'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setReplyLang(lang)}
                    className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full cursor-pointer"
                    style={{
                      backgroundColor: replyLang === lang ? 'var(--accent)' : 'transparent',
                      color: replyLang === lang ? 'var(--accent-contrast)' : 'var(--text-muted)',
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:bg-black/5"
                style={{ color: 'var(--text)' }}
                aria-label={muted ? 'Unmute Cimiw meow sound' : 'Mute Cimiw meow sound'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:bg-black/5"
                style={{ color: 'var(--text)' }}
                aria-label="Close Cimiw chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="px-3 py-2 border-b flex items-center gap-1.5 overflow-x-auto"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
          >
            {QUICK_ACTIONS.map((qa) => (
              <button
                key={qa.id}
                type="button"
                onClick={() => handleQuickRecap(qa.id)}
                className="px-2.5 py-1 text-[11px] font-medium border rounded-full whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text)',
                }}
              >
                {qa.label}
              </button>
            ))}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="space-y-2">
                <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                      backgroundColor: m.role === 'user' ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: m.role === 'user' ? 'var(--accent-contrast)' : 'var(--text)',
                    }}
                  >
                    {m.text || (loading ? '···' : '')}
                  </div>
                </div>

                {m.proposedAction && (
                  <div
                    className="max-w-[92%] rounded-xl border p-3 text-xs space-y-2.5"
                    style={{
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--surface-elevated)',
                      color: 'var(--text)',
                    }}
                  >
                    <div className="font-semibold" style={{ color: 'var(--accent)' }}>
                      {m.proposedAction.status === 'confirmed'
                        ? 'Added to your planner'
                        : m.proposedAction.status === 'cancelled'
                          ? 'Cancelled'
                          : 'Please confirm before I save:'}
                    </div>
                    <p className="leading-snug">{renderActionDetails(m.proposedAction)}</p>
                    {m.proposedAction.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => resolveActionStatus(m.id, 'confirmed')}
                          className="theme-btn-primary px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Confirm &amp; add
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveActionStatus(m.id, 'cancelled')}
                          className="theme-btn-secondary px-3 py-1.5 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {error && (
              <div className="text-xs rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-rose-700" role="alert">
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Talk to Cimiw (EN / ID)..."
              maxLength={1500}
              className="theme-input flex-1 px-3.5 py-2 text-sm min-h-[42px]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="theme-btn-primary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              aria-label="Send message to Cimiw"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          className="w-10 h-10 rounded-full shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
          }}
          aria-label={muted ? 'Unmute Cimiw meow' : 'Mute Cimiw meow'}
        >
          {muted ? <VolumeX className="w-4 h-4 opacity-70" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            onClearCelebration();
          }}
          className="theme-btn-primary h-11 px-4 rounded-full shadow-lg inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer"
          aria-label={open ? 'Close Cimiw chat' : 'Open Cimiw chat'}
        >
          <MessageCircle className="w-4 h-4" />
          <span>{open ? 'Close' : 'Chat'}</span>
        </button>

        <div
          className="rounded-full p-1 shadow-lg"
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <CimiwAvatar
            theme={theme}
            size="md"
            wave={!open && !celebrationMessage}
            celebrating={Boolean(celebrationMessage)}
            interactive
          />
        </div>
      </div>
    </div>
  );
}
