import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Globe, Loader2 } from 'lucide-react';
import { destinations } from '../data/destinations';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const QUICK_PROMPTS_EN = [
  'Plan a trip under ₹5,000',
  'Find cheap transport',
  'Recommend budget hotels',
  'Best tourist places in Tamil Nadu',
  'Famous local foods',
  'Calculate my trip budget',
];

const QUICK_PROMPTS_TA = [
  '₹5,000க்குள் சுற்றுலா திட்டம்',
  'குறைந்த கட்டண போக்குவரத்து',
  'பட்ஜெட் ஹோட்டல்கள்',
  'தமிழ்நாட்டின் சிறந்த இடங்கள்',
  'பிரபலமான உள்ளூர் உணவுகள்',
  'பயண பட்ஜெட் கணக்கிடு',
];

function generateLocalReply(query, contextDest, setContextDest, chatLang) {
  const q = query.toLowerCase().trim();

  // Check if user mentioned a specific destination
  const matchedDest = destinations.find(
    (d) => q.includes(d.name.toLowerCase()) || q.includes(d.id.toLowerCase())
  );

  if (matchedDest) {
    setContextDest(matchedDest);
    if (chatLang === 'ta') {
      return (
        `📍 **${matchedDest.name} (${matchedDest.state})** — மதிப்பீடு: ₹${matchedDest.dailyBudget}/நாள்\n` +
        `• தங்குமிடம்: ${matchedDest.stayCost}\n` +
        `• உணவு: ${matchedDest.foodCost} (${matchedDest.localFood})\n` +
        `• சிறந்த நேரம்: ${matchedDest.bestTime}\n` +
        `• குறிப்பு: ${matchedDest.travelTips}\n\n` +
        `ரயில்/பஸ், ஹோட்டல் அல்லது உணவு செலவு பற்றி மேலும் கேளுங்கள்!`
      );
    }
    return (
      `📍 **${matchedDest.name} (${matchedDest.state})** — Est. ₹${matchedDest.dailyBudget}/day\n` +
      `• Stay: ${matchedDest.stayCost}\n` +
      `• Food: ${matchedDest.foodCost} (${matchedDest.localFood})\n` +
      `• Best Time: ${matchedDest.bestTime}\n` +
      `• Local Transport: ${matchedDest.localTransport}\n` +
      `• Tip: ${matchedDest.travelTips}\n\n` +
      `Ask follow-ups like "Can I go by train?", "Suggest a cheap hotel", or "What about food expenses?"`
    );
  }

  // Context-aware follow-ups using remembered destination
  if (contextDest) {
    if (q.includes('train') || q.includes('bus') || q.includes('transport') || q.includes('போக்குவரத்து')) {
      return (
        `🚆 **Transport for ${contextDest.name} (Estimated):**\n` +
        `• Local: ${contextDest.localTransport}\n` +
        `• Tip: ${contextDest.travelTips}\n` +
        `• Check live tickets on **IRCTC** (trains), **TNSTC / RedBus** (buses), or **Google Flights**.`
      );
    }
    if (q.includes('hotel') || q.includes('stay') || q.includes('hostel') || q.includes('தங்குமிடம்')) {
      return (
        `🏨 **Budget Stay in ${contextDest.name} (Estimated):**\n` +
        `• Typical range: ${contextDest.stayCost}\n` +
        `• Look for hostels, homestays, or government/temple guest houses near main transit hubs. Verify live availability on Hostelworld or Booking.com.`
      );
    }
    if (q.includes('food') || q.includes('eat') || q.includes('உணவு')) {
      return (
        `🍽️ **Food in ${contextDest.name} (Estimated):**\n` +
        `• Daily budget: ${contextDest.foodCost}\n` +
        `• Must-try local dishes: ${contextDest.localFood}`
      );
    }
  }

  // Under ₹5,000 / budget trips
  if (q.includes('5,000') || q.includes('5000') || q.includes('cheap') || q.includes('குறைந்த') || q.includes('₹5,000')) {
    const cheap = [...destinations]
      .sort((a, b) => a.dailyBudget - b.dailyBudget)
      .slice(0, 5)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return (
      `💰 **Best Trips Under ₹5,000 (2–3 Days, Estimated):**\n` +
      `• Top picks: ${cheap}\n` +
      `• Tip: Use **Trip Planner** to calculate exact stay, food & transport per person.`
    );
  }

  // Tamil Nadu places
  if (q.includes('tamil nadu') || q.includes('தமிழ்நாடு')) {
    const tn = destinations
      .filter((d) => d.state === 'Tamil Nadu')
      .slice(0, 6)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return `🏛️ **Top Places in Tamil Nadu:**\n${tn}\n\nName any place (e.g., Ooty, Madurai, Kodaikanal, Tiruvannamalai) for full details!`;
  }

  // Transport comparison
  if (q.includes('transport') || q.includes('bus') || q.includes('train') || q.includes('flight') || q.includes('போக்குவரத்து')) {
    return (
      `🚌 **Cheap Transport Tips in India (Estimated):**\n` +
      `• **Trains (IRCTC Sleeper/2S)**: Cheapest for long distances.\n` +
      `• **Govt Buses (TNSTC/KSRTC/APSRTC)**: Best for hill stations & temple towns.\n` +
      `• **Compare Travel**: Use our Compare Travel page, then verify live fares on IRCTC or RedBus.`
    );
  }

  // Budget hotels
  if (q.includes('hotel') || q.includes('stay') || q.includes('ஹோட்டல்')) {
    return (
      `🏨 **Budget Stay Guide:**\n` +
      `• **Hostels (Zostel / goSTOPS)**: ₹400–₹800/night (great for solo travellers).\n` +
      `• **Homestays & Lodges**: ₹600–₹1,200/night (best for families/groups).\n` +
      `• **Temple/Ashram Guest Houses**: ₹300–₹600/night in Tiruvannamalai, Tirupati & Rameswaram.`
    );
  }

  // Food
  if (q.includes('food') || q.includes('உணவு')) {
    return (
      `🍛 **Famous Budget Indian Foods:**\n` +
      `• **Tamil Nadu**: Madurai Jigarthanda, Kumbakonam degree coffee, idli-sambar (₹150–₹350/day).\n` +
      `• **Kerala**: Appam & stew, Malabar parotta, sadya.\n` +
      `• **North India**: Chole bhature, Varanasi chaat, momos & thukpa.`
    );
  }

  // Budget calculator
  if (q.includes('budget') || q.includes('calculate') || q.includes('கணக்கிடு')) {
    return (
      `🧮 **Quick Trip Budget Formula (Per Person/Day):**\n` +
      `• Stay: 35% | Food: 25% | Transport: 20% | Local Travel: 10% | Sightseeing: 10%\n` +
      `• Open our **Trip Planner** page to calculate your exact total and share on WhatsApp!`
    );
  }

  return chatLang === 'ta'
    ? `வணக்கம்! இந்தியாவில் எந்த இடத்திற்கும் பட்ஜெட் பயணம் திட்டமிட உதவுவேன். ஊட்டி, மதுரை, மூணார், கோவா போன்ற இடங்களைக் கேளுங்கள்!`
    : `I’m **JJ Travel AI**! Tell me your **starting city, destination, days, and budget** (e.g., "Plan a 3-day trip to Ooty from Chennai"), or tap a quick question below.`;
}

export default function TripChatbot() {
  const { lang } = useApp();
  const [open, setOpen] = useState(false);
  const [chatLang, setChatLang] = useState(lang || 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [contextDest, setContextDest] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Welcome to **JJ Travel AI** — Your Personal India Travel Planner! Ask me about destinations, trains/buses, budget hotels, local food, or day-wise itineraries.',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await api.aiChat(nextMessages, chatLang);
      if (res?.reply) {
        setMessages((prev) => [...prev, { role: 'bot', text: res.reply }]);
        setLoading(false);
        return;
      }
    } catch {
      // Fall back instantaneously to local context-aware planner
    } finally {
      setLoading(false);
    }

    const fallback = generateLocalReply(trimmed, contextDest, setContextDest, chatLang);
    setMessages((prev) => [...prev, { role: 'bot', text: fallback }]);
  };

  const quickPrompts = chatLang === 'ta' ? QUICK_PROMPTS_TA : QUICK_PROMPTS_EN;

  return (
    <>
      {!open && (
        <div className="chatbot-fab-wrap">
          <button
            type="button"
            className="chatbot-fab-btn"
            onClick={() => setOpen(true)}
            aria-label="Open JJ Travel AI"
            style={{
              background: '#0F766E',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 999,
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 10px 26px rgba(13, 34, 61, 0.34)',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.88rem',
            }}
          >
            <MessageCircle size={21} />
            <span className="chatbot-fab-label">JJ Travel AI</span>
          </button>
        </div>
      )}

      {open && (
        <div className="chatbot-window">
          <div
            style={{
              background: 'linear-gradient(135deg, #0D223D 0%, #0F766E 100%)',
              color: '#FFFFFF',
              padding: '13px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Sparkles size={18} color="#F28C45" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', lineHeight: 1.2 }}>JJ Travel AI</div>
                <div style={{ fontSize: '0.72rem', opacity: 0.88 }}>Offline & Live India Planner</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => setChatLang((l) => (l === 'en' ? 'ta' : 'en'))}
                title="Switch chat language"
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  border: 'none',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '4px 9px',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Globe size={12} />
                <span>{chatLang === 'en' ? 'தமிழ்' : 'EN'}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 2 }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              background: 'var(--bg-ivory-alt)',
            }}
          >
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  padding: '10px 13px',
                  borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  fontSize: '0.86rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-line',
                  background: m.role === 'user' ? '#0F766E' : 'var(--card-bg)',
                  color: m.role === 'user' ? '#FFFFFF' : 'var(--text-main)',
                  border: m.role === 'bot' ? '1px solid var(--border)' : 'none',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                {m.text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={idx}>{part.slice(2, -2)}</strong>
                  ) : (
                    part
                  )
                )}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '8px 12px',
                  borderRadius: 12,
                  fontSize: '0.84rem',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--text-muted)',
                }}
              >
                <Loader2 size={14} className="spin" />
                <span>Planning your answer...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div
            style={{
              padding: '8px 10px',
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              borderTop: '1px solid var(--border)',
              background: 'var(--card-bg)',
            }}
          >
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '0.74rem',
                  fontWeight: 500,
                  padding: '5px 11px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-ivory-alt)',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                }}
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            style={{
              display: 'flex',
              gap: 8,
              padding: 10,
              borderTop: '1px solid var(--border)',
              background: 'var(--card-bg)',
            }}
          >
            <input
              type="text"
              className="form-control"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={chatLang === 'ta' ? 'பயணம் பற்றி கேளுங்கள்...' : 'Ask about any India trip...'}
              style={{ flex: 1, height: 40, fontSize: '0.87rem' }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              aria-label="Send message"
              style={{ height: 40, width: 42, padding: 0 }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
