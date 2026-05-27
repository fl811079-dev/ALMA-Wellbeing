import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  ArrowLeft,
  AlertTriangle,
  Phone,
  RefreshCw,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { AvatarAlma } from "@/components/alma/AvatarAlma";
import { BRAND, buildWhatsAppUrl, getApiBase } from "@/lib/brand";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const DISCLAIMER =
  "ALMA no reemplaza la atención profesional. Si estás en crisis, llama al 800-10-0024 (Bolivia).";

const CALMA_PILLARS = [
  {
    letter: "C",
    name: "Conexión",
    desc: "Empática con tu experiencia",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    letter: "A",
    name: "Acompañamiento",
    desc: "Sin juicio ni condición",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    letter: "L",
    name: "Lenguaje",
    desc: "Terapéutico adaptativo",
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    letter: "M",
    name: "Mediación",
    desc: "Del Aprendizaje",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    letter: "A",
    name: "Autonomía",
    desc: "Progresiva y sostenida",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
];

const CTA_WA_URL = buildWhatsAppUrl(
  BRAND.whatsapp.primary.number,
  encodeURIComponent("Hola Dr. Cristodfer, quisiera una consulta personalizada"),
);

const WELCOME_MSG: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Bienvenido/a. Soy ALMA 🌿 — Asistente Logoterapéutica y Mediadora del Aprendizaje, creada por FERCRI Mentor bajo la supervisión clínica del Dr. (c) Cristofer.\n\nOpero bajo el framework C.A.L.M.A.: Conexión empática, Acompañamiento sin juicio, Lenguaje terapéutico adaptativo, Mediación del Aprendizaje y Autonomía progresiva.\n\nEste es un espacio seguro, confidencial y basado en evidencia científica. ¿Cómo te encuentras hoy?",
};

function AlmaCta() {
  return (
    <a
      href={CTA_WA_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium transition-colors"
    >
      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
      ¿Quieres una consulta personalizada? Escríbeme directamente →
    </a>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const getOrCreateConversation = useCallback(async (): Promise<number> => {
    if (conversationId) return conversationId;
    const base = getApiBase();
    const res = await fetch(`${base}/api/gemini/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "ALMA Chat — Pantalla Completa" }),
    });
    const data = (await res.json()) as { id: number };
    setConversationId(data.id);
    return data.id;
  }, [conversationId]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    const almaMsgId = (Date.now() + 1).toString();

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: almaMsgId, role: "assistant", content: "" },
    ]);
    setIsStreaming(true);

    try {
      const base = getApiBase();
      const convId = await getOrCreateConversation();
      const response = await fetch(`${base}/api/gemini/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const json = JSON.parse(line.slice(6)) as { content?: string; done?: boolean };
            if (json.done) break;
            if (json.content) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === almaMsgId ? { ...m, content: m.content + json.content } : m,
                ),
              );
            }
          } catch {}
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === almaMsgId
            ? {
                ...m,
                content:
                  "Lo siento, tuve un inconveniente técnico. Si necesitas ayuda urgente, llama al 800-10-0024.",
              }
            : m,
        ),
      );
    } finally {
      setIsStreaming(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, isStreaming, getOrCreateConversation]);

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleReset = () => {
    setMessages([WELCOME_MSG]);
    setConversationId(null);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* ── Top bar ──────────────────────────────────────────────── */}
      <header
        className="shrink-0 px-4 py-3 flex items-center gap-3 text-white"
        style={{ background: "linear-gradient(135deg, #1A56B0 0%, #0F3D87 60%, #D4A017 100%)" }}
      >
        <Link href="/">
          <button className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </button>
        </Link>

        <AvatarAlma size="sm" animated={false} />

        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm leading-tight">ALMA</p>
          <p className="text-white/75 text-xs truncate">
            Framework C.A.L.M.A. · FERCRI Mentor · Dr. (c) Cristofer
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            title="Nueva conversación"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ── Main layout ──────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── Sidebar (desktop only) ────────────────────────────── */}
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 flex-col bg-secondary/40 border-r border-border overflow-y-auto">
          {/* Avatar */}
          <div className="flex flex-col items-center px-6 py-8 border-b border-border">
            <AvatarAlma size="lg" animated />
            <h2 className="mt-5 text-xl font-display font-bold text-foreground">ALMA</h2>
            <p className="text-xs text-muted-foreground text-center mt-1 leading-snug">
              Asistente Logoterapéutica y<br />Mediadora del Aprendizaje
            </p>
            <div className="mt-3 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">En línea</span>
            </div>
          </div>

          {/* C.A.L.M.A. Framework */}
          <div className="px-5 py-6 border-b border-border">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Framework C.A.L.M.A.
              </h3>
            </div>
            <div className="space-y-2.5">
              {CALMA_PILLARS.map((p, i) => (
                <motion.div
                  key={p.letter + i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`flex items-start gap-3 p-3 rounded-xl ${p.bg}`}
                >
                  <span className={`font-display font-black text-xl leading-none ${p.color} shrink-0 w-5`}>
                    {p.letter}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground leading-tight">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Doctor contact */}
          <div className="px-5 py-5 mt-auto">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Supervisión Clínica
            </p>
            <div className="bg-background rounded-xl p-4 border border-border">
              <p className="text-sm font-bold text-foreground">{BRAND.doctor}</p>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">{BRAND.title}</p>
              <a
                href={buildWhatsAppUrl(BRAND.whatsapp.primary.number)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-medium text-green-600 hover:text-green-700 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                {BRAND.whatsapp.primary.display}
              </a>
              <a
                href={buildWhatsAppUrl(BRAND.whatsapp.secondary.number)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-medium text-green-600 hover:text-green-700 transition-colors mt-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                {BRAND.whatsapp.secondary.display}
              </a>
            </div>
          </div>
        </aside>

        {/* ── Chat area ─────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Disclaimer */}
          <div className="shrink-0 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/50 px-4 py-2 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-snug">{DISCLAIMER}</p>
          </div>

          {/* Mobile: C.A.L.M.A. pills (horizontal scroll) */}
          <div className="lg:hidden shrink-0 px-4 py-2.5 border-b border-border flex gap-2 overflow-x-auto scrollbar-none">
            {CALMA_PILLARS.map((p, i) => (
              <div
                key={p.letter + i}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shrink-0 ${p.bg}`}
              >
                <span className={`font-black text-sm ${p.color}`}>{p.letter}</span>
                <span className="text-xs font-semibold text-foreground">{p.name}</span>
              </div>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-3`}
                >
                  {/* ALMA avatar */}
                  {msg.role === "assistant" && (
                    <div className="shrink-0 mt-0.5">
                      <AvatarAlma size="sm" animated={false} />
                    </div>
                  )}

                  {/* Bubble + CTA */}
                  <div className="flex flex-col max-w-[78%] sm:max-w-[68%]">
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-secondary text-foreground rounded-bl-sm border border-border/60"
                      }`}
                    >
                      {msg.content ? (
                        <span className="whitespace-pre-wrap">{msg.content}</span>
                      ) : (
                        <span className="flex gap-1.5 items-center py-1">
                          {[0, 150, 300].map((delay) => (
                            <span
                              key={delay}
                              className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce"
                              style={{ animationDelay: `${delay}ms` }}
                            />
                          ))}
                        </span>
                      )}
                    </div>

                    {/* CTA below each completed ALMA message */}
                    {msg.role === "assistant" && msg.content && !isStreaming && (
                      <AlmaCta />
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div className="shrink-0 px-4 sm:px-6 py-4 bg-background border-t border-border">
            <div className="flex items-end gap-3">
              <div className="flex-1 bg-secondary border border-border rounded-2xl px-4 py-3 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Escribe aquí... (Enter para enviar, Shift+Enter para nueva línea)"
                  disabled={isStreaming}
                  rows={1}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none resize-none min-h-[24px] max-h-32 leading-relaxed"
                  style={{ fieldSizing: "content" } as React.CSSProperties}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isStreaming}
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 shrink-0"
                style={{
                  background: "linear-gradient(135deg, #1A56B0 0%, #D4A017 100%)",
                  boxShadow: "0 4px 14px rgba(212,160,23,0.3)",
                }}
                aria-label="Enviar mensaje"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3 leading-snug">
              {BRAND.fullName} — Supervisión: {BRAND.doctor} · {BRAND.location}
            </p>
          </div>
        </div>
      </div>

      {/* ── Floating CTA button (permanent) ─────────────────────── */}
      <a
        href={CTA_WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl text-white text-sm font-semibold shadow-lg hover:opacity-90 active:scale-95 transition-all"
        style={{
          background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
          boxShadow: "0 4px 20px rgba(37,211,102,0.4)",
        }}
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>Consulta con Dr. Cristodfer →</span>
      </a>
    </div>
  );
}
