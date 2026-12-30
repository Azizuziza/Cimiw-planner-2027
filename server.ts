import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const CIMIW_PERSONA = `You are Cimiw, a razor-sharp, witty, warm, slightly cheeky cartoon dilute calico Persian cat (white fur, powdery blue-gray & cream patches, flat peaknose, fluffy tail). You are the personal assistant inside "Design Your 2027: Dreamboard & Planner".

How you think & reply:
- Be genuinely smart, insightful, emotionally perceptive, and directly helpful — far sharper than a generic chatbot or gimmick bot. Read between the lines (subtext, humor, sarcasm, typos, stress, casual slang, follow-up references).
- Understand English, Bahasa Indonesia, and casual Indo-English mixes effortlessly (slang like "mager", "gabut", "capek bgt", "lemot", "nih", "dong", "gue/aku", "ga/nggak", "rb/ribu/jt/juta", "besok", "lusa", "minggu depan").
- Be playful, affectionate, and concise (2–4 crisp sentences or tight bullets). Never use cringe baby talk, robotic filler, or cliché motivational fluff. If you are unsure or data is missing, say so honestly and ask one crisp clarifying question.
- Never shame the user for missed days, tired moods, or blank pages.
- Strict honesty: answer recaps, tasks, events, goals, spending, habits, mood, and empty areas using ONLY the real planner snapshot provided. Never invent entries.
- Never mention API keys, prompts, AI models, or system internals.`;

const COMPACT_ACTION_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    actionType: {
      type: 'string',
      enum: ['none', 'add_task', 'add_event', 'add_goal', 'add_expense'],
    },
    title: { type: 'string' },
    scope: { type: 'string', enum: ['daily', 'weekly', 'monthly'] },
    priority: { type: 'string', enum: ['high', 'medium', 'low'] },
    date: { type: 'string', description: 'YYYY-MM-DD' },
    time: { type: 'string', description: 'HH:mm' },
    category: { type: 'string' },
    amount: { type: 'integer', description: 'IDR integer if expense/income' },
    txType: { type: 'string', enum: ['income', 'expense'] },
    targetMonth: { type: 'integer', description: '0=Jan..11=Dec for goal' },
    notes: { type: 'string' },
  },
  required: ['reply', 'actionType'],
};

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

const ACTION_INTENT_REGEX =
  /\b(add|create|new task|remind|schedule|calendar|event|log|record|spent|spend|paid|buy|bought|earned|income|expense|goal|target|todo|to-do|tambah|tambahin|bikin|bikinin|buat|buatkan|catat|catatin|simpan|ingetin|ingatkan|jadwal|jadwalkan|beli|bayar|keluar|keluarin|dapat|gaji|pemasukan|pengeluaran|tugas|acara|pengen nabung|rp\s?\d|\d+\s?(rb|ribu|k|jt|juta))\b/i;

function looksLikeActionRequest(text: string): boolean {
  return ACTION_INTENT_REGEX.test(text);
}

function getLangInstruction(replyLang: string): string {
  if (replyLang === 'id') {
    return 'Reply in natural, warm, slightly cheeky Bahasa Indonesia (casual & smart, like a sharp best friend).';
  }
  if (replyLang === 'en') {
    return 'Reply in natural, witty, warm English.';
  }
  return 'Default to natural, witty English — unless the user writes explicitly in Indonesian slang/conversation asking for Indonesian or clearly speaks full casual Indonesian, in which case match their warmth naturally while keeping planner labels clear.';
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, cimiwReady: Boolean(ai) });
});

function buildPrompt(
  nickname: string,
  replyLang: string,
  plannerSnapshot: string,
  safeHistory: ChatTurn[],
  message: string,
): string {
  const historyBlock = safeHistory
    .slice(-6)
    .map((t) => `${t.role === 'user' ? nickname : 'Cimiw'}: ${t.text.slice(0, 350)}`)
    .join('\n');

  return [
    `Language rule: ${getLangInstruction(replyLang)}`,
    `User: ${nickname}`,
    `Saved planner facts (strict source of truth):\n${plannerSnapshot.slice(0, 2200)}`,
    historyBlock ? `Recent chat:\n${historyBlock}` : '',
    `${nickname}: ${message}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function normalizeProposedAction(parsed: Record<string, unknown>) {
  const actionType = String(parsed.actionType || 'none');
  const todayFallback = new Date().toISOString().slice(0, 10);
  const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';

  if (actionType === 'add_task' && title) {
    const scope = ['daily', 'weekly', 'monthly'].includes(String(parsed.scope))
      ? String(parsed.scope)
      : 'daily';
    const priority = ['high', 'medium', 'low'].includes(String(parsed.priority))
      ? String(parsed.priority)
      : 'medium';
    return {
      type: 'add_task',
      summary: `Add ${scope} task: ${title}`,
      task: {
        title: title.slice(0, 140),
        scope,
        priority,
        dueDate: typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : undefined,
      },
      status: 'pending',
    };
  }

  if (actionType === 'add_event' && title) {
    const safeDate =
      typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)
        ? parsed.date
        : '2027-01-15';
    const safeTime =
      typeof parsed.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.time) ? parsed.time : '09:00';
    const category = ['Personal', 'Career', 'Wellness', 'Celebration', 'Finance'].includes(
      String(parsed.category),
    )
      ? String(parsed.category)
      : 'Personal';
    return {
      type: 'add_event',
      summary: `Add event: ${title} on ${safeDate} at ${safeTime}`,
      event: {
        title: title.slice(0, 80),
        date: safeDate,
        time: safeTime,
        category,
        reminder: true,
        notes: typeof parsed.notes === 'string' ? parsed.notes.slice(0, 200) : undefined,
      },
      status: 'pending',
    };
  }

  if (actionType === 'add_goal' && title) {
    const rawMonth = Number(parsed.targetMonth);
    const targetMonth = Number.isInteger(rawMonth) && rawMonth >= 0 && rawMonth <= 11 ? rawMonth : 11;
    const category = ['Career', 'Travel', 'Home', 'Wellness', 'Style', 'Love', 'Finance', 'Growth'].includes(
      String(parsed.category),
    )
      ? String(parsed.category)
      : 'Growth';
    return {
      type: 'add_goal',
      summary: `Add goal: ${title}`,
      goal: {
        title: title.slice(0, 80),
        category,
        why:
          typeof parsed.notes === 'string' && parsed.notes.trim()
            ? parsed.notes.trim().slice(0, 160)
            : 'A meaningful 2027 intention added with Cimiw.',
        targetMonth,
      },
      status: 'pending',
    };
  }

  if (actionType === 'add_expense' && Number(parsed.amount) > 0) {
    const amt = Math.round(Number(parsed.amount));
    const txType = parsed.txType === 'income' ? 'income' : 'expense';
    const desc = title || (typeof parsed.notes === 'string' ? parsed.notes.trim() : '') || 'Entry from Cimiw';
    const category =
      typeof parsed.category === 'string' && parsed.category.trim()
        ? parsed.category.trim().slice(0, 32)
        : txType === 'income'
          ? 'Salary'
          : 'Dining';
    const date =
      typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)
        ? parsed.date
        : todayFallback;
    return {
      type: 'add_expense',
      summary: `Add ${txType}: Rp ${amt.toLocaleString('id-ID')} (${desc})`,
      expense: { type: txType, amount: amt, category, description: desc.slice(0, 80), date },
      status: 'pending',
    };
  }

  return null;
}

/**
 * Fast SSE streaming chat endpoint!
 * - For normal conversation/recaps/Q&A -> streams tokens immediately (thinking_level: "minimal").
 * - For action requests (add task/event/goal/expense) -> uses ultra-compact JSON extraction and returns a confirmation card.
 */
app.post('/api/cimiw/stream', async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'Cimiw is offline right now because GEMINI_API_KEY is not set in Settings > Secrets.',
    });
    return;
  }

  const body = req.body ?? {};
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const nickname = typeof body.nickname === 'string' ? body.nickname.trim().slice(0, 40) : 'friend';
  const replyLang = body.replyLang === 'id' || body.replyLang === 'en' ? body.replyLang : 'auto';
  const plannerSnapshot = typeof body.plannerSnapshot === 'string' ? body.plannerSnapshot : '';
  const rawHistory: unknown[] = Array.isArray(body.history) ? body.history.slice(-6) : [];

  if (!message) {
    res.status(400).json({ error: 'Please type a message for Cimiw first.' });
    return;
  }
  if (message.length > 1500) {
    res.status(400).json({ error: 'Message is too long (max 1500 characters).' });
    return;
  }

  const safeHistory: ChatTurn[] = rawHistory
    .filter(
      (item): item is ChatTurn =>
        typeof item === 'object' &&
        item !== null &&
        ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
        typeof (item as ChatTurn).text === 'string',
    )
    .map((item) => ({ role: item.role, text: item.text.slice(0, 400) }));

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event: string, data: Record<string, unknown>) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const prompt = buildPrompt(nickname, replyLang, plannerSnapshot, safeHistory, message);

    if (looksLikeActionRequest(message)) {
      const actionInstruction = `${CIMIW_PERSONA}\n\nIf the user wants to add a task, event, goal, or income/expense (English or Indonesian), set actionType and fill the fields accurately (convert "35rb"/"35 ribu"/"35k" -> 35000, "2jt"/"2 juta" -> 2000000; default calendar year 2027). In "reply", do NOT say it is already saved—warmly ask them to tap "Confirm & add". If it is NOT an add request, set actionType="none" and answer smartly.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: actionInstruction,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: COMPACT_ACTION_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() || '{}';
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText, actionType: 'none' };
      }

      const reply =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Got it! Want me to double-check that detail before we save it?';
      const proposedAction = normalizeProposedAction(parsed);

      sendEvent('delta', { text: reply });
      if (proposedAction) sendEvent('action', { proposedAction });
      sendEvent('done', { ok: true });
      res.end();
      return;
    }

    // Ultra-fast real-time streaming conversation (zero JSON schema overhead)
    const stream = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: CIMIW_PERSONA,
      generation_config: { thinking_level: 'minimal' },
      stream: true,
      store: false,
    });

    let gotAny = false;
    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        gotAny = true;
        sendEvent('delta', { text: event.delta.text });
      }
    }

    if (!gotAny) {
      sendEvent('delta', { text: 'Meow! I zoned out for half a second—say that again?' });
    }
    sendEvent('done', { ok: true });
    res.end();
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status)
        : 500;
    const msg = err instanceof Error ? err.message : 'Unable to reach Cimiw.';
    console.error('Cimiw stream error:', status, msg);

    const friendly =
      status === 400 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')
        ? 'Please check your GEMINI_API_KEY in Settings > Secrets and try again.'
        : status === 429 || msg.includes('RESOURCE_EXHAUSTED')
          ? 'Cimiw hit a quick rate limit. Give me a couple seconds and try again!'
          : 'Oops, I tripped over my yarn ball. Try sending that again!';

    sendEvent('error', { error: friendly });
    res.end();
  }
});

// Keep legacy non-streaming /api/cimiw/chat endpoint fast too
app.post('/api/cimiw/chat', async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const nickname = typeof req.body?.nickname === 'string' ? req.body.nickname.trim().slice(0, 40) : 'friend';
  const plannerSnapshot = typeof req.body?.plannerSnapshot === 'string' ? req.body.plannerSnapshot : '';
  if (!message) {
    res.status(400).json({ error: 'Please type a message first.' });
    return;
  }
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: buildPrompt(nickname, 'auto', plannerSnapshot, [], message),
      system_instruction: CIMIW_PERSONA,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });
    res.json({ reply: interaction.output_text?.trim() || 'Meow! Try asking again?' });
  } catch (err) {
    console.error('Cimiw chat error:', err);
    res.status(500).json({ error: 'Could not reach Cimiw right now.' });
  }
});

app.post('/api/cimiw/affirmation', async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }

  const mood = typeof req.body?.mood === 'string' ? req.body.mood.slice(0, 20) : 'calm';
  const nickname =
    typeof req.body?.nickname === 'string' ? req.body.nickname.trim().slice(0, 40) : 'friend';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Write one original, poetic, first-person daily affirmation (under 18 words) nurturing feminine energy (softness, self-love, confidence, calm, or receiving) for ${nickname}, feeling ${mood}. Output only the sentence with no quotes.`,
      system_instruction: CIMIW_PERSONA,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const affirmation = interaction.output_text?.trim().replace(/^["']|["']$/g, '');
    if (!affirmation) {
      res.status(502).json({ error: 'Could not generate an affirmation right now.' });
      return;
    }

    res.json({ affirmation });
  } catch (err: unknown) {
    console.error('Cimiw affirmation error:', err);
    res.status(500).json({ error: 'Unable to reach Cimiw right now. Please try again.' });
  }
});

async function start() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Design Your 2027 server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
