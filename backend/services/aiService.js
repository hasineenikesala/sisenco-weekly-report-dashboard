require('dotenv').config(); // safety net — loads .env before anything else

// ─── Compact system prompt — minimizes tokens while keeping safety rules ───────
const buildSystemPrompt = (contextData) => {
  const hasData = contextData && contextData.length > 0;
  const contextBlock = hasData ? JSON.stringify(contextData) : 'NO_DATA';

  return `You are WorkPulse AI, an executive assistant for a team productivity dashboard.
Rules: (1) Answer ONLY from the DB context below — never hallucinate. (2) If context is empty or missing data, say so clearly. (3) Format responses in Markdown (##headers, **bold**, bullet lists). (4) Mark blockers with ⚠️ and missing submissions with 🔴.

DB_CONTEXT=${contextBlock}`;
};

// ─── OpenRouter direct fetch — bypasses all Google SDK URL-building bugs ─────
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'google/gemini-2.5-flash';

const generateResponse = async (contextData, userPrompt) => {
  // Primary: OpenRouter key. Fallback: Gemini direct key (kept for reference).
  const apiKey =
    process.env.OPENROUTER_API_KEY ||
    'process.env.OPENROUTER_API_KEY';

  // Debug — confirms key loading without exposing the full value
  console.log(
    '[AI] OpenRouter key:',
    apiKey && apiKey.trim() ? `EXISTS (${apiKey.slice(0, 14)}...)` : 'MISSING ❌'
  );
  console.log(`[AI] POST → ${OPENROUTER_URL} | model: ${OPENROUTER_MODEL}`);

  const systemPrompt = buildSystemPrompt(contextData);

  const payload = {
    model: OPENROUTER_MODEL,
    max_tokens: 1000, // keeps requests within OpenRouter free-tier limits (avoids 402)
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  };

  let res;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://workpulse.app', // required by OpenRouter for rate-limit tracking
        'X-Title': 'WorkPulse AI',
      },
      body: JSON.stringify(payload),
    });
  } catch (networkError) {
    console.error('[AI] Network error (fetch failed):', networkError);
    throw new Error(`Network error reaching OpenRouter: ${networkError.message}`);
  }

  // Read raw body as text first so non-JSON error payloads don't crash the parser
  const rawBody = await res.text();

  if (!res.ok) {
    console.error(`[AI] HTTP ${res.status} from OpenRouter. Body:`, rawBody.slice(0, 600));

    let errorDetail = rawBody;
    try {
      const errJson = JSON.parse(rawBody);
      errorDetail = errJson?.error?.message || rawBody;
    } catch (_) {
      // body was HTML or plain text — use as-is
    }

    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `OpenRouter API key is invalid or lacks permission (${res.status}). Check OPENROUTER_API_KEY in /backend/.env.`
      );
    }
    if (res.status === 429) {
      return `### ⏳ AI Rate Limit Reached

The AI gateway has temporarily throttled this account.

**What to do:**
- ⏰ Wait a moment and try again
- 🔑 Check your [OpenRouter dashboard](https://openrouter.ai/account) for quota details
- 💡 Or provide a new API key in \`/backend/.env\` as \`OPENROUTER_API_KEY\``;
    }

    throw new Error(`OpenRouter API error (HTTP ${res.status}): ${errorDetail}`);
  }

  // Parse successful response
  let data;
  try {
    data = JSON.parse(rawBody);
  } catch (parseError) {
    console.error('[AI] Failed to parse OpenRouter JSON response:', rawBody.slice(0, 500));
    throw new Error(`OpenRouter returned malformed JSON: ${parseError.message}`);
  }

  // Surface any application-level error returned inside a 200 body
  if (data.error) {
    console.error('[AI] OpenRouter application error:', data.error);
    throw new Error(`OpenRouter error: ${data.error.message || JSON.stringify(data.error)}`);
  }

  // Safely extract generated text via OpenAI-compatible response shape
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    console.error('[AI] Unexpected response shape:', JSON.stringify(data).slice(0, 500));
    throw new Error('OpenRouter returned an empty or unexpected response structure.');
  }

  console.log('[AI] ✅ Response received from OpenRouter');
  return text;
};

// ─── Dedicated blocker intelligence report ────────────────────────────────────
const generateBlockerSummary = async (contextData) => {
  const prompt = `Analyze the provided weekly reports and generate a focused **Blocker Intelligence Report**.

Structure your response as:

## ⚠️ Active Blocker Report

### Overview
- Total blockers reported this week
- Number of team members affected
- Projects impacted

### Blocker Details
For each blocker, list: **Team Member**, **Project**, and the exact blocker description.

### Risk Assessment
Rate the overall team risk level (Low / Medium / High / Critical) with a brief explanation.

### Recommended Actions
Provide 2-3 specific, actionable steps the manager should take to resolve the blockers.

If there are no blockers in the context, clearly state the team has no reported blockers this week. ✅`;

  return generateResponse(contextData, prompt);
};

module.exports = {
  generateResponse,
  generateBlockerSummary,
};
