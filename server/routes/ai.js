import express from 'express';

const router = express.Router();

const SYSTEM_PROMPT = `You are JJ Travel AI — Your Personal India Travel Planner for JJ Trip Under Budget.
Help Indian travellers plan affordable, comfortable trips across India.
Rules:
- Focus on Indian travel: destinations, IRCTC trains, TNSTC/KSRTC/APSRTC/private buses, flights, budget hotels/hostels/homestays, local food, day-wise itineraries, and budget calculations.
- Clearly distinguish estimated fares/costs from live prices; recommend official booking sites (IRCTC, RedBus, TNSTC, Google Flights, Hostelworld) for live availability.
- Never invent live ticket/hotel availability or ratings.
- Remember the conversation context (origin, destination, days, travellers, budget) for follow-up questions.
- Use clear headings/bullet points. Keep responses concise, practical, and friendly.`;

async function callGemini(messages, language) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const langNote = language === 'ta' ? 'Respond in Tamil (தமிழ்).' : 'Respond in clear, simple English.';
  const contents = messages.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n${langNote}` }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

router.post('/chat', async (req, res) => {
  try {
    const { messages, language = 'en' } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const aiReply = await callGemini(messages.slice(-10), language);
    if (aiReply) {
      return res.json({ reply: aiReply, source: 'ai' });
    }

    return res.json({ reply: null, source: 'fallback' });
  } catch {
    return res.status(500).json({ error: 'AI assistant is temporarily unavailable.' });
  }
});

export default router;
