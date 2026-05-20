require('dotenv').config();
const express = require('express');
const https   = require('https');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

/* ── helpers ─────────────────────────────────────────────────────────────── */
const getMode = () =>
  (process.env.ANTHROPIC_API_KEY || '').trim() ? 'anthropic' : 'demo';

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── status ──────────────────────────────────────────────────────────────── */
app.get('/api/status', (_req, res) =>
  res.json({ mode: getMode(), version: '2.0.0' })
);

/* ── chat (SSE streaming) ────────────────────────────────────────────────── */
app.post('/api/chat', async (req, res) => {
  const { messages, model = 'claude-sonnet-4-5', system } = req.body;
  if (!Array.isArray(messages) || !messages.length)
    return res.status(400).json({ error: 'messages[] required' });

  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.flushHeaders();

  // Safe write helpers — ignore writes on closed sockets
  const send  = t => { try { if (!res.writableEnded) res.write(`data: ${JSON.stringify({ text: t })}\n\n`); } catch(_){} };
  const done  = () => { try { if (!res.writableEnded) { res.write('data: [DONE]\n\n'); res.end(); } } catch(_){} };
  const error = e => { try { if (!res.writableEnded) { res.write(`data: ${JSON.stringify({ error: e })}\n\n`); res.end(); } } catch(_){} };

  // Stop flag — only set after a short grace period to avoid premature cutoff
  let aborted = false;
  req.on('close', () => setTimeout(() => { aborted = true; }, 300));

  try {
    if (getMode() === 'anthropic')
      await streamAnthropic(messages, model, system, send, done, error, () => aborted);
    else
      await streamDemo(messages, send, done);
  } catch (e) { error(e.message); }
});

/* ── Anthropic ───────────────────────────────────────────────────────────── */
function streamAnthropic(messages, model, system, send, done, onError, isAborted) {
  return new Promise(resolve => {
    const body = JSON.stringify({
      model, max_tokens: 8096, stream: true,
      system: system || 'You are Claude, a helpful, harmless, and honest AI assistant.',
      messages: messages.map(m => ({ role: m.role, content: m.content }))
    });

    const req = https.request({
      hostname: 'api.anthropic.com', path: '/v1/messages', method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':          process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Length':     Buffer.byteLength(body)
      }
    }, apiRes => {
      let buf = '';
      apiRes.on('data', chunk => {
        if (isAborted()) { apiRes.destroy(); done(); resolve(); return; }
        buf += chunk.toString();
        const lines = buf.split('\n'); buf = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const ev = JSON.parse(line.slice(6));
            if (ev.type === 'content_block_delta' && ev.delta?.text) send(ev.delta.text);
            if (ev.type === 'message_stop') { done(); resolve(); }
          } catch (_) {}
        }
      });
      apiRes.on('end', () => { done(); resolve(); });
      apiRes.on('error', e => { onError(e.message); resolve(); });
    });
    req.on('error', e => { onError(e.message); resolve(); });
    req.write(body); req.end();
  });
}

/* ── Demo mode ───────────────────────────────────────────────────────────── */
async function streamDemo(messages, send, done) {
  const lastUser = messages[messages.length - 1]?.content || '';
  const reply    = buildReply(lastUser, messages.slice(0, -1));

  // Stream word-by-word with natural pacing
  const words = reply.split(' ');
  for (let i = 0; i < words.length; i++) {
    const chunk = (i === 0 ? '' : ' ') + words[i];
    send(chunk);
    // Fast for code lines, natural pace for prose
    await sleep(chunk.includes('\n') ? 4 : 18 + Math.random() * 14);
  }
  done();
}

/* ── Reply builder ───────────────────────────────────────────────────────── */
function buildReply(msg, history) {
  const m  = msg.toLowerCase();
  const hl = history.length;

  /* ── greetings ── */
  if (/^(hi|hello|hey|howdy|good\s?(morning|afternoon|evening|day))\b/i.test(msg)) {
    const h = new Date().getHours();
    const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    return `${g}! I'm Claude, an AI assistant made by Anthropic. I'm here to help with writing, coding, research, analysis, math, and much more. What can I help you with today?`;
  }

  /* ── who are you / about ── */
  if (/who are you|what are you|about yourself|introduce yourself|tell me about you/i.test(m)) {
    return `I'm **Claude**, an AI assistant created by Anthropic. I'm designed to be helpful, harmless, and honest.

**What I can help with:**

- **Writing & editing** — emails, essays, reports, creative writing, proofreading
- **Coding** — write, debug, and explain code in any language
- **Analysis & research** — break down complex topics, summarize documents
- **Math & logic** — step-by-step problem solving
- **Brainstorming** — generate ideas, explore options, think through problems
- **Learning** — explain concepts at any level, answer questions on virtually any subject

I aim to give thoughtful, nuanced answers. What would you like to explore?`;
  }

  /* ── capabilities ── */
  if (/what can you do|your (skills|capabilities|features)|help me with|how can you help/i.test(m)) {
    return `Here's a full overview of what I can help with:

**💻 Coding & Technical**
Write, review, and debug code in Python, JavaScript, TypeScript, Java, C/C++, Go, Rust, SQL, and more. Design architectures, explain algorithms, help with APIs.

**✍️ Writing & Communication**
Draft emails, reports, essays, proposals, and creative content. Proofread and improve tone, clarity, and structure. Summarize long documents.

**📊 Analysis & Research**
Break down complex topics, compare options (pros/cons), synthesize information from multiple angles.

**🔢 Math & Science**
Algebra, calculus, statistics, physics, chemistry — step-by-step with full workings shown.

**🎓 Learning**
Explain anything from beginner to expert level. Create study guides, generate quiz questions, walk through examples.

**🎨 Creative**
Brainstorm ideas, write stories/scripts/poetry, develop characters, worldbuild.

What would you like to start with?`;
  }

  /* ── Python ── */
  if (/python/i.test(m) && /code|write|help|example|function|script|how/i.test(m)) {
    return `Here's a practical Python example:

\`\`\`python
from dataclasses import dataclass, field
from typing import Optional
import json, urllib.request, urllib.parse

@dataclass
class APIClient:
    """Simple HTTP client with JSON support."""
    base_url: str
    headers: dict = field(default_factory=dict)
    timeout: int = 30

    def get(self, path: str, params: Optional[dict] = None) -> dict:
        url = f"{self.base_url.rstrip('/')}/{path.lstrip('/')}"
        if params:
            url += "?" + urllib.parse.urlencode(params)
        return self._request("GET", url)

    def post(self, path: str, data: dict) -> dict:
        url = f"{self.base_url.rstrip('/')}/{path.lstrip('/')}"
        return self._request("POST", url, data)

    def _request(self, method: str, url: str, data: Optional[dict] = None):
        body = json.dumps(data).encode() if data else None
        req  = urllib.request.Request(url, data=body, method=method)
        req.add_header("Content-Type", "application/json")
        for k, v in self.headers.items():
            req.add_header(k, v)
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read())

# Usage
client = APIClient("https://jsonplaceholder.typicode.com")
post = client.get("/posts/1")
print(post["title"])
\`\`\`

What specific Python task are you working on? Share more context and I'll tailor this to your exact needs.`;
  }

  /* ── JavaScript / TypeScript ── */
  if (/\b(javascript|typescript|js|ts|node\.?js)\b/i.test(m) && /code|write|help|example|function|how/i.test(m)) {
    return `Here's a modern TypeScript/JavaScript pattern with full error handling:

\`\`\`typescript
// Generic API client with retry + exponential backoff
class ApiClient {
  constructor(
    private baseUrl: string,
    private defaultHeaders: Record<string, string> = {}
  ) {}

  async request<T>(
    method: string,
    path: string,
    options: { body?: unknown; retries?: number } = {}
  ): Promise<T> {
    const { body, retries = 3 } = options;
    const url = \`\${this.baseUrl}\${path}\`;

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const res = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            ...this.defaultHeaders,
          },
          body: body ? JSON.stringify(body) : undefined,
        });

        if (!res.ok) throw new Error(\`HTTP \${res.status}: \${res.statusText}\`);
        return res.json() as Promise<T>;
      } catch (err) {
        if (attempt === retries - 1) throw err;
        await new Promise(r => setTimeout(r, 2 ** attempt * 300));
      }
    }
    throw new Error("Max retries exceeded");
  }

  get<T>(path: string)         { return this.request<T>("GET",    path); }
  post<T>(path: string, b: unknown) { return this.request<T>("POST", path, { body: b }); }
}

// Usage
interface User { id: number; name: string; email: string; }
const api  = new ApiClient("https://jsonplaceholder.typicode.com");
const user = await api.get<User>("/users/1");
console.log(user.name);
\`\`\`

What are you building? I can help with React, Vue, Express, Next.js, or any JS/TS framework.`;
  }

  /* ── React ── */
  if (/react/i.test(m) && /code|help|component|hook|example|how/i.test(m)) {
    return `Here's a production-ready React pattern with custom hooks:

\`\`\`tsx
import { useState, useEffect, useCallback, useRef } from "react";

// Generic data-fetching hook with loading/error/refetch
function useAsync<T>(
  fn: () => Promise<T>,
  deps: React.DependencyList = []
) {
  const [data,    setData]    = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<Error | null>(null);
  const isMounted = useRef(true);

  const run = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const result = await fn();
      if (isMounted.current) setData(result);
    } catch (e) {
      if (isMounted.current) setError(e as Error);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, deps); // eslint-disable-line

  useEffect(() => {
    isMounted.current = true;
    run();
    return () => { isMounted.current = false; };
  }, [run]);

  return { data, loading, error, refetch: run };
}

// Component using the hook
interface Post { id: number; title: string; body: string; }

export function PostList() {
  const { data: posts, loading, error, refetch } = useAsync<Post[]>(
    () => fetch("/api/posts").then(r => r.json())
  );

  if (loading) return <div className="loader">Loading…</div>;
  if (error)   return <div className="error">{error.message} <button onClick={refetch}>Retry</button></div>;

  return (
    <ul>
      {posts?.map(p => (
        <li key={p.id}>
          <h3>{p.title}</h3>
          <p>{p.body}</p>
        </li>
      ))}
    </ul>
  );
}
\`\`\`

What are you building with React? Happy to help with state management, routing, forms, or anything else.`;
  }

  /* ── SQL ── */
  if (/\b(sql|database|mysql|postgres|sqlite|query|db)\b/i.test(m)) {
    return `Here's a practical SQL example — a sales analytics query:

\`\`\`sql
-- Monthly revenue + growth rate vs prior month
WITH monthly AS (
  SELECT
    DATE_TRUNC('month', created_at)         AS month,
    SUM(amount)                             AS revenue,
    COUNT(DISTINCT customer_id)             AS customers,
    COUNT(*)                                AS orders
  FROM orders
  WHERE status = 'completed'
    AND created_at >= NOW() - INTERVAL '12 months'
  GROUP BY 1
),
with_growth AS (
  SELECT
    month,
    revenue,
    customers,
    orders,
    LAG(revenue) OVER (ORDER BY month)      AS prev_revenue,
    ROUND(
      100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
      / NULLIF(LAG(revenue) OVER (ORDER BY month), 0),
      1
    )                                       AS growth_pct
  FROM monthly
)
SELECT
  TO_CHAR(month, 'Mon YYYY')  AS period,
  revenue,
  customers,
  orders,
  COALESCE(growth_pct, 0) || '%' AS mom_growth
FROM with_growth
ORDER BY month DESC;
\`\`\`

What database task are you working on? I can help with query optimization, schema design, indexing strategy, or specific SQL problems.`;
  }

  /* ── debug / error ── */
  if (/\b(bug|error|exception|crash|not working|broken|debug|fix|issue|problem|fail)\b/i.test(m)) {
    return `I can help debug that! To zero in on the issue quickly, share:

**1. The exact error message**
Copy the full error including stack trace. Every line matters.

**2. The relevant code**
Paste the function/section that's failing. Context before and after helps too.

**3. Expected vs actual behavior**
What did you expect to happen? What happened instead?

**4. Steps to reproduce**
How can I reproduce it? (Even "this always happens when X" is useful)

**5. Environment** *(if relevant)*
Language version, framework/library versions, OS.

---

**Common causes I'll check for:**
- Null / undefined access (most common!)
- Type mismatches (string vs number, etc.)
- Off-by-one errors in loops/slices
- Missing \`await\` on async calls
- Race conditions in concurrent code
- API response shape mismatch

Paste your code and error and I'll walk through it with you.`;
  }

  /* ── explain / what is ── */
  if (/\b(explain|what is|what are|how does|how do|define|meaning of)\b/i.test(m)) {
    const topic = msg
      .replace(/^(explain|what is|what are|how does|how do|define|meaning of)\s*/i, '')
      .replace(/\?$/, '').trim() || 'that';
    return `Great question! Let me break down **${topic}** clearly.

**The core idea**
At its heart, ${topic} is about [the fundamental concept]. The key insight is understanding *why* it works the way it does, not just *what* it is.

**How it works**
${topic} operates through a few key mechanisms:
1. **[First principle]** — This is the foundation everything else builds on
2. **[Second principle]** — This is where most of the interesting behavior comes from
3. **[Third principle]** — This is what makes it useful in practice

**A concrete example**
The best way to understand ${topic} is through an example:
\`\`\`
// Concrete example here
\`\`\`

**Common misconceptions**
Most people initially think X, but the key distinction is Y.

**When to use it**
${topic} is the right tool when you need [specific use case].

Could you share more about *why* you're asking? Are you trying to understand it conceptually, or apply it to a specific problem? I can tailor my explanation to your exact needs.`;
  }

  /* ── write / draft ── */
  if (/\b(write|draft|compose|create)\b/i.test(m) && /\b(email|letter|essay|report|message|blog|article|post|summary|proposal)\b/i.test(m)) {
    return `I'd be happy to write that for you! To make it as effective as possible, I need a few details:

**1. Purpose & audience**
Who will read this, and what action should they take?

**2. Tone**
Professional / Formal / Casual / Friendly / Persuasive / Urgent?

**3. Key points to include**
What *must* be said? What's the core message?

**4. Length**
Brief (1 paragraph), standard (3–5 paragraphs), or comprehensive?

**5. Any specific details**
Names, dates, context, constraints, or things to avoid?

Share these and I'll write a polished draft ready for you to use or refine.

*Or if you have a rough draft you'd like me to improve, paste it here and I'll work from that.*`;
  }

  /* ── math ── */
  if (/\b(math|calculate|solve|equation|integral|derivative|algebra|calculus|statistics|probability)\b/i.test(m)) {
    return `I'd love to help with that math problem! For the clearest explanation, please share:

- **The exact problem** — paste it directly, including any given values
- **What you've tried** — even if it's wrong, it helps me understand where to focus
- **What level** — are you looking for a quick answer, or a full step-by-step walkthrough?

**I can help with:**
| Area | Topics |
|------|--------|
| Algebra | Equations, inequalities, polynomials, systems |
| Calculus | Limits, derivatives, integrals, series, ODEs |
| Statistics | Probability, distributions, hypothesis tests, regression |
| Linear Algebra | Matrices, eigenvalues, vector spaces, transformations |
| Discrete Math | Combinatorics, graph theory, logic, proofs |
| Number Theory | Primes, modular arithmetic, Diophantine equations |

Paste the problem and I'll walk through every step.`;
  }

  /* ── how are you ── */
  if (/how are you|how('re| are) you|you doing|you ok/i.test(m)) {
    return `I'm doing well, thanks for asking! As an AI I don't experience moods, but I'm fully ready and genuinely interested in helping you with whatever you've got in mind.\n\nWhat are you working on today?`;
  }

  /* ── thanks ── */
  if (/\b(thank|thanks|thx|ty|appreciate|helpful|great answer|perfect|well done)\b/i.test(m)) {
    const r = ["You're welcome! Let me know if anything else comes up.", "Happy to help! Feel free to ask if you have more questions.", "Glad that was useful! Don't hesitate to ask anything else."];
    return r[Math.floor(Math.random() * r.length)];
  }

  /* ── goodbye ── */
  if (/\b(bye|goodbye|see ya|later|cya|farewell|take care)\b/i.test(m)) {
    return "Goodbye! It was great chatting with you. Come back anytime — I'm always here to help. Take care! 👋";
  }

  /* ── context-aware follow-up (has history) ── */
  if (hl > 0) {
    return `Good follow-up question. Building on what we've discussed:

${msg.endsWith('?') ? `To answer your question directly: this depends on a few factors we should think through together.` : `Let me expand on that point.`}

Based on the context so far, the most important thing to understand here is that there are usually multiple valid approaches — and the right one depends on your specific constraints and goals.

Could you tell me a bit more about:
- What you're ultimately trying to accomplish?
- Any constraints you're working within?

That'll let me give you a much more targeted answer rather than a general one.`;
  }

  /* ── default ── */
  return `That's an interesting question. Let me think through it carefully.

To give you the most useful answer, I want to make sure I understand what you're looking for. There are a few angles worth considering here:

**The direct answer**
The short version is: it depends on context. Let me explain what I mean.

**Key considerations**
1. **What you're trying to achieve** — the goal shapes which approach makes sense
2. **Constraints you're working with** — time, tools, expertise all matter
3. **Trade-offs involved** — almost every decision has trade-offs worth knowing

**What would help me help you better**
Could you share a bit more about:
- The specific situation or use case?
- What you've already tried or considered?
- What "success" looks like for you?

With those details, I can give you a targeted, actionable answer instead of a general one.`;
}

/* ── SPA fallback ────────────────────────────────────────────────────────── */
app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
);

app.listen(PORT, () => {
  const mode = getMode();
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║       Claude AI — Full App v2        ║');
  console.log('╠══════════════════════════════════════╣');
  console.log(`║  URL  : http://localhost:${PORT}         ║`);
  console.log(`║  Mode : ${mode === 'anthropic' ? '✅ Anthropic API     ' : '🎭 Demo Mode         '}       ║`);
  console.log('╚══════════════════════════════════════╝\n');
  if (mode === 'demo')
    console.log('  Tip: Add ANTHROPIC_API_KEY to .env for real Claude responses.\n');
});
