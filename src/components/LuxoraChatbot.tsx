import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatInr } from '../lib/format';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  designIds?: string[];
  productIds?: string[];
}

const SUGGESTED_QUESTIONS = [
  'Suggest a luxury design for my 2BHK apartment.',
  'Which interior is best for a small bedroom?',
  'Suggest a modular kitchen under ₹3 lakh.',
  'Which sofa will suit an emerald green living room?',
];

export function LuxoraChatbot() {
  const { designs, products } = useCatalog();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Namaste. I am your LUXORA AI Design Expert. Share your BHK configuration, room dimensions, or INR budget, and I will recommend tailored interior designs and furniture from our collection.',
    },
  ]);

  const catalogSummary = useMemo(() => {
    const desText = designs
      .slice(0, 20)
      .map((d) => `DESIGN[${d.id}]: ${d.title} | Room: ${d.roomCategory} | Style: ${d.style} | Budget: ₹${d.estimatedBudgetInr}`)
      .join('\n');
    const prodText = products
      .slice(0, 25)
      .map((p) => `PRODUCT[${p.id}]: ${p.name} | Cat: ${p.category} | Price: ₹${p.priceInr}`)
      .join('\n');
    return `${desText}\n${prodText}`;
  }, [designs, products]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          catalogSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to connect to LUXORA AI Design Expert.');
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || 'Here are my curated recommendations for your residence.',
          designIds: Array.isArray(data.recommendedDesignIds) ? data.recommendedDesignIds : [],
          productIds: Array.isArray(data.recommendedProductIds) ? data.recommendedProductIds : [],
        },
      ]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'LUXORA AI Design Expert is temporarily unavailable. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-gold-gradient px-4 py-3 rounded-full shadow-2xl flex items-center gap-2.5 text-xs font-semibold tracking-wider uppercase transition-transform hover:scale-[1.02]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>LUXORA AI Expert</span>
        </button>
      ) : (
        <div className="w-[92vw] sm:w-[400px] h-[540px] max-h-[82vh] bg-[#07130D] border border-[#C99A42]/45 rounded-lg shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 bg-[#050705] border-b border-[#C99A42]/25 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C99A42]" />
              <div>
                <p className="font-serif-display text-lg text-[#E8C77E] leading-tight">
                  LUXORA AI Design Expert
                </p>
                <p className="text-[11px] text-[#BDB8AA]">Indian Interiors &amp; Catalog Concierge</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Expert Chat"
              className="text-[#BDB8AA] hover:text-[#E8C77E]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#C99A42] text-[#050705] font-medium'
                      : 'bg-[#10251A] border border-[#C99A42]/25 text-[#F3EBDD]'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Linked Designs */}
                {msg.designIds && msg.designIds.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-full max-w-[88%]">
                    {msg.designIds
                      .map((id) => designs.find((d) => d.id === id))
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((d) => (
                        <Link
                          key={d!.id}
                          to={`/designs/${d!.id}`}
                          onClick={() => setOpen(false)}
                          className="block p-2 rounded border border-[#C99A42]/30 bg-[#050705] hover:border-[#E8C77E] text-xs"
                        >
                          <span className="text-[#E8C77E] font-medium block truncate">{d!.title}</span>
                          <span className="text-[11px] text-[#BDB8AA]">
                            {d!.roomCategory} · Est. {formatInr(d!.estimatedBudgetInr)}
                          </span>
                        </Link>
                      ))}
                  </div>
                )}

                {/* Linked Products */}
                {msg.productIds && msg.productIds.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-full max-w-[88%]">
                    {msg.productIds
                      .map((id) => products.find((p) => p.id === id))
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((p) => (
                        <Link
                          key={p!.id}
                          to={`/shop/${p!.id}`}
                          onClick={() => setOpen(false)}
                          className="block p-2 rounded border border-[#C99A42]/30 bg-[#050705] hover:border-[#E8C77E] text-xs"
                        >
                          <span className="text-[#F3EBDD] font-medium block truncate">{p!.name}</span>
                          <span className="text-[11px] text-[#E8C77E] font-mono-tabular">
                            {formatInr(p!.priceInr)}
                          </span>
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#BDB8AA] italic px-2">Curating recommendations...</div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="px-4 py-2 border-t border-[#C99A42]/15 flex flex-wrap gap-1.5 bg-[#050705]/60">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="text-[11px] px-2.5 py-1 rounded border border-[#C99A42]/25 text-[#E8C77E] hover:bg-[#10251A] text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-3 border-t border-[#C99A42]/25 bg-[#050705] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about 2BHK designs, sofas, budgets..."
              className="flex-1 bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#BDB8AA]/50 focus:outline-none focus:border-[#E8C77E]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-gold-gradient px-3.5 py-2 rounded flex items-center justify-center disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
