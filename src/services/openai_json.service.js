const { config } = require('../config/env');
const { hit } = require('./rate_counter.service');

// The one place the backend calls OpenAI. Used only to STRUCTURE/ARRANGE text, photos and candidate lists; every
// result goes back through code validators, never straight to the database.
const configured = () => Boolean(config.openaiApiKey) && !/PLACEHOLDER/i.test(config.openaiApiKey);

// label names the feature in the usage log; maxTokens caps the reply (and so the bill) of one call.
async function chatJson({ system, userText, imageDataUrl = null, timeoutMs = 60000, maxTokens = 2500, label = 'chat' }) {
  // spend backstop shared by every user and instance; callers already treat a throw as "AI unavailable"
  if ((await hit('ai-daily', 24 * 60 * 60 * 1000)) > config.aiDailyCallLimit) throw new Error('OpenAI daily call limit reached');
  const content = imageDataUrl ? [{ type: 'text', text: userText }, { type: 'image_url', image_url: { url: imageDataUrl } }] : userText;
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'content-type': 'application/json', authorization: `Bearer ${config.openaiApiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content }],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI request failed (${res.status})`);
  const body = await res.json();
  console.log(`OpenAI usage [${label}${imageDataUrl ? '+image' : ''}] in=${body.usage?.prompt_tokens ?? '?'} out=${body.usage?.completion_tokens ?? '?'}`);
  return JSON.parse(body.choices?.[0]?.message?.content || '{}');
}

module.exports = { configured, chatJson };
