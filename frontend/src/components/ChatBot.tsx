import { useState, useRef, useEffect } from 'react';
import { useT } from '../theme';
import { chatApi } from '../api/client';
import { Ico, ICONS } from './ui';

type Msg = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  "What's my total revenue?",
  'Which products are low on stock?',
  'How many active stores do I have?',
  'List recent overdue invoices',
];

export default function ChatBot() {
  const t = useT();
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState<Msg[]>([]);
  const [draft, setDraft]     = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr]         = useState('');
  const scrollRef             = useRef<HTMLDivElement>(null);
  const inputRef              = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, sending]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setErr('');
    setDraft('');
    const next: Msg[] = [...msgs, { role: 'user', content: trimmed }];
    setMsgs(next);
    setSending(true);
    try {
      const res = await chatApi.send(next);
      setMsgs(m => [...m, { role: 'assistant', content: res.message }]);
    } catch (e: any) {
      setErr(e.message || 'Chat failed');
    } finally {
      setSending(false);
    }
  };

  const reset = () => { setMsgs([]); setErr(''); setDraft(''); };

  return (
    <>
      {/* Floating bubble */}
      {!open && (
        <button onClick={() => setOpen(true)} title="Ask the assistant" style={{
          position: 'fixed', bottom: 24, right: 24, width: 54, height: 54, borderRadius: 27,
          background: `linear-gradient(135deg, ${t.amber}, ${t.amberDark})`,
          border: 'none', cursor: 'pointer', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 8px 24px ${t.amber}55, 0 2px 8px rgba(0,0,0,0.18)`,
          transition: 'transform 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, width: 380, height: 560,
          background: t.s1, border: `1px solid ${t.border}`, borderRadius: 14,
          boxShadow: '0 16px 48px rgba(0,0,0,0.25)', zIndex: 1000,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 14px', borderBottom: `1px solid ${t.border}`,
            background: t.s2,
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: `linear-gradient(135deg, ${t.amber}, ${t.amberDark})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: t.text }}>ERP Assistant</div>
              <div style={{ fontSize: 11, color: t.text3, display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: 50, background: t.green }} />
                Ask about your data
              </div>
            </div>
            {msgs.length > 0 && (
              <button onClick={reset} title="New chat" style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                width: 28, height: 28, borderRadius: 6, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Ico d={ICONS.refresh} size={14} color={t.text3} />
              </button>
            )}
            <button onClick={() => setOpen(false)} title="Close" style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              width: 28, height: 28, borderRadius: 6, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Ico d={ICONS.x} size={14} color={t.text3} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} style={{
            flex: 1, overflow: 'auto', padding: '14px',
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            {msgs.length === 0 && (
              <div>
                <div style={{ fontSize: 13, color: t.text2, marginBottom: 12, lineHeight: 1.5 }}>
                  Hi! I can answer questions about your ERP data — inventory, customers, invoices, finances, and more. Try one of these:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => send(s)} disabled={sending} style={{
                      textAlign: 'left', background: t.s2, border: `1px solid ${t.border}`,
                      borderRadius: 8, padding: '8px 10px', fontSize: 12.5, color: t.text,
                      cursor: 'pointer', fontFamily: t.font,
                    }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = t.amber)}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = t.border)}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                background: m.role === 'user' ? `${t.amber}18` : t.s2,
                border: m.role === 'user' ? `1px solid ${t.amber}30` : `1px solid ${t.border}`,
                color: t.text, borderRadius: 10, padding: '8px 11px',
                fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
              }}>
                {m.content}
              </div>
            ))}
            {sending && (
              <div style={{
                alignSelf: 'flex-start', background: t.s2,
                border: `1px solid ${t.border}`, borderRadius: 10,
                padding: '8px 11px', fontSize: 13, color: t.text3,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ display: 'inline-flex', gap: 3 }}>
                  <Dot delay={0} /><Dot delay={0.15} /><Dot delay={0.3} />
                </span>
                Thinking…
              </div>
            )}
            {err && (
              <div style={{
                alignSelf: 'flex-start', background: `${t.red}14`,
                border: `1px solid ${t.red}40`, borderRadius: 10,
                padding: '8px 11px', fontSize: 12.5, color: t.red,
              }}>{err}</div>
            )}
          </div>

          {/* Input */}
          <div style={{ borderTop: `1px solid ${t.border}`, padding: 10, background: t.s1 }}>
            <div style={{
              display: 'flex', alignItems: 'flex-end', gap: 8,
              background: t.s2, border: `1px solid ${t.border}`,
              borderRadius: 10, padding: '6px 8px 6px 12px',
            }}>
              <textarea
                ref={inputRef}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send(draft);
                  }
                }}
                placeholder="Ask anything…"
                disabled={sending}
                rows={1}
                style={{
                  flex: 1, resize: 'none', background: 'transparent',
                  border: 'none', outline: 'none', color: t.text,
                  fontSize: 13, fontFamily: t.font, lineHeight: 1.5,
                  maxHeight: 100, padding: '4px 0',
                }}
              />
              <button onClick={() => send(draft)} disabled={sending || !draft.trim()} title="Send" style={{
                width: 30, height: 30, borderRadius: 8, border: 'none',
                background: !draft.trim() || sending ? t.border : t.amber,
                cursor: !draft.trim() || sending ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={!draft.trim() || sending ? t.text3 : '#fff'} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7Z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Dot({ delay }: { delay: number }) {
  const t = useT();
  return (
    <span style={{
      width: 5, height: 5, borderRadius: 50, background: t.text3,
      animation: `chatdot 1s ${delay}s infinite ease-in-out`,
    }} />
  );
}

// Inject keyframes once
if (typeof document !== 'undefined' && !document.getElementById('chatbot-keyframes')) {
  const style = document.createElement('style');
  style.id = 'chatbot-keyframes';
  style.textContent = '@keyframes chatdot { 0%, 80%, 100% { opacity: 0.3 } 40% { opacity: 1 } }';
  document.head.appendChild(style);
}
