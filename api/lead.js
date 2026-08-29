// POST /api/lead
// Body: { firmName, city, practiceArea, email, score, total, unlocked, timestamp }
//
// This forwards every submission to a webhook URL of your choice — a Zapier "Catch Hook",
// a Make.com scenario, an n8n webhook, or your CRM's inbound webhook endpoint. Any of these
// can then drop the lead into a Google Sheet, your CRM, or send you an email/Slack alert,
// with zero extra code here.
//
// Set LEAD_WEBHOOK_URL in your hosting provider's environment variables to enable forwarding.
// If it's not set, this still succeeds (so the frontend doesn't break) but only logs the lead.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const lead = req.body || {};

  console.log('New AI visibility check lead:', JSON.stringify(lead));

  const webhookUrl = process.env.LEAD_WEBHOOK_URL;

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      });
    } catch (err) {
      // Don't fail the user's request just because the webhook forward failed —
      // the lead is still in your server logs either way.
      console.error('Lead webhook forward failed:', err);
    }
  }

  return res.status(200).json({ ok: true });
}
