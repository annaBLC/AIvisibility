// POST /api/assess
// Body: { prompt: string }
// Holds the real Anthropic API key server-side — never expose this key in frontend code.
// Set ANTHROPIC_API_KEY in your Vercel project's Environment Variables before deploying.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing "prompt" in request body' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in your hosting provider\'s environment variables.' });
  }

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system:
          "You are answering as a helpful AI assistant would when someone asks for a local professional recommendation. Use web search to find real, current, specific law firm names for the request. Give a short, natural answer naming 2-5 real firms if you can find them. At the very end of your reply, on its own new line, write exactly: FIRMS: followed by a comma-separated list of every distinct firm name you mentioned above (or FIRMS: none if you found none).",
        messages: [{ role: 'user', content: prompt }],
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      }),
    });

    const data = await anthropicRes.json();

    if (!anthropicRes.ok) {
      return res.status(anthropicRes.status).json({ error: data.error?.message || 'Anthropic API error' });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('assess.js error:', err);
    return res.status(500).json({ error: 'Something went wrong contacting the AI provider.' });
  }
}
