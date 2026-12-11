import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { destinations } from '../data/destinations';

const QUICK_PROMPTS = [
  'Cheapest trips under ₹1,000/day',
  'Best hill stations',
  'Ooty budget & stay',
  'Goa trip tips',
];

function generateReply(query) {
  const q = query.toLowerCase().trim();

  // 1. Check if user asked about a specific destination
  const matchedDest = destinations.find(
    (d) => q.includes(d.name.toLowerCase()) || q.includes(d.id.toLowerCase())
  );
  if (matchedDest) {
    return (
      `${matchedDest.name} (${matchedDest.state}) — ₹${matchedDest.dailyBudget}/day\n` +
      `• Stay: ${matchedDest.stayCost}\n` +
      `• Food: ${matchedDest.foodCost} (${matchedDest.localFood})\n` +
      `• Best Time: ${matchedDest.bestTime}\n` +
      `• Tip: ${matchedDest.travelTips}`
    );
  }

  // 2. Cheapest / under 1000
  if (q.includes('cheap') || q.includes('under 1000') || q.includes('under ₹1,000') || q.includes('lowest')) {
    const cheap = [...destinations]
      .sort((a, b) => a.dailyBudget - b.dailyBudget)
      .slice(0, 5)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return `Top budget-friendly destinations: ${cheap}. Ask me about any of them for stay, food & travel tips!`;
  }

  // 3. Category queries
  if (q.includes('hill') || q.includes('mountain')) {
    const hills = destinations
      .filter((d) => d.category === 'Hill Stations')
      .slice(0, 5)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return `Popular Hill Stations: ${hills}.`;
  }

  if (q.includes('beach')) {
    const beaches = destinations
      .filter((d) => d.category === 'Beaches')
      .slice(0, 5)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return `Best Budget Beaches: ${beaches}.`;
  }

  if (q.includes('temple') || q.includes('spiritual')) {
    const temples = destinations
      .filter((d) => d.category === 'Temples')
      .slice(0, 5)
      .map((d) => `${d.name} (₹${d.dailyBudget}/day)`)
      .join(', ');
    return `Sacred Temple Towns: ${temples}.`;
  }

  // 4. Default helpful response
  return (
    `I can help you plan any trip in India! Try asking:\n` +
    `• "Ooty budget & stay"\n` +
    `• "Cheapest trips under ₹1,000/day"\n` +
    `• "Best hill stations" or "Best beaches"\n` +
    `• Or name any place like Munnar, Hampi, Varanasi, Madurai, or Goa.`
  );
}

export default function TripChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I’m your TripUnderBudget AI Assistant. Ask me about any destination, daily budget, stay, food, or travel tips!',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = generateReply(trimmed);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'bot', text: reply }]);
    setInput('');
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Trip Assistant"
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 999,
            background: 'var(--teal, #0f766e)',
            color: '#fff',
            border: 'none',
            borderRadius: 999,
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.22)',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.92rem',
          }}
        >
          <MessageCircle size={19} />
          <span>Trip AI</span>
        </button>
      )}

      {open && (
        <div
          className="card"
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 'min(360px, calc(100vw - 32px))',
            height: 460,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 14px 36px rgba(15, 23, 42, 0.25)',
          }}
        >
          <div
            style={{
              background: 'var(--teal, #0f766e)',
              color: '#fff',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <Sparkles size={18} />
              <span>TripUnderBudget AI</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              background: 'var(--bg-alt, #f8fafc)',
            }}
          >
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '9px 12px',
                  borderRadius: 12,
                  fontSize: '0.86rem',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-line',
                  background: m.role === 'user' ? 'var(--teal, #0f766e)' : 'var(--card-bg, #fff)',
                  color: m.role === 'user' ? '#fff' : 'var(--text, #0f172a)',
                  border: m.role === 'bot' ? '1px solid var(--border, #e2e8f0)' : 'none',
                }}
              >
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div
            style={{
              padding: '6px 10px',
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              borderTop: '1px solid var(--border, #e2e8f0)',
              background: 'var(--card-bg, #fff)',
            }}
          >
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '0.75rem',
                  padding: '4px 9px',
                  borderRadius: 999,
                  border: '1px solid var(--border, #cbd5e1)',
                  background: 'transparent',
                  color: 'var(--text, #0f172a)',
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
              borderTop: '1px solid var(--border, #e2e8f0)',
              background: 'var(--card-bg, #fff)',
            }}
          >
            <input
              type="text"
              className="form-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any trip..."
              style={{ flex: 1, padding: '8px 10px', fontSize: '0.88rem' }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              aria-label="Send message"
              style={{ padding: '8px 12px' }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
