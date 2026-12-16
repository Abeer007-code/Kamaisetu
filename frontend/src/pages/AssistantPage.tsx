import { Bot, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Card, Input, LaneDivider, StatusBadge, useToast } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import { askAssistant } from "../lib/api";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export function AssistantPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [question, setQuestion] = useState("");
  const [replyLang, setReplyLang] = useState<"auto" | "en" | "hi" | "hinglish">("auto");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [asking, setAsking] = useState(false);

  const sendQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    if (!accessToken) {
      showToast("Sign in to ask the assistant about your personal records.", "warning");
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setQuestion("");
    setAsking(true);
    try {
      const res = await askAssistant(accessToken, trimmed, replyLang);
      setMessages((prev) => [...prev, { role: "assistant", text: res.answer }]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Assistant request failed", "error");
    } finally {
      setAsking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(question);
  };

  return (
    <div className="space-y-5">
      <Card size="standard">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display flex items-center gap-2 text-2xl font-extrabold text-[#14213D] dark:text-white">
              <Bot className="h-6 w-6 text-[#20C997]" />
              <span>{t.screens.assistant.title}</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.screens.assistant.subtitle}
            </p>
          </div>
          <select
            value={replyLang}
            onChange={(e) => setReplyLang(e.target.value as "auto" | "en" | "hi" | "hinglish")}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="auto">Auto (EN / HI / Hinglish)</option>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>

        <div className="mt-3">
          <StatusBadge status="profit" label={t.assistantPage.groundingNote} />
        </div>

        <LaneDivider />

        {/* Suggested Question Chips */}
        <div className="flex flex-wrap gap-2">
          {t.assistantPage.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void sendQuestion(chip)}
              disabled={asking}
              className="rounded-full border border-slate-300 bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#14213D] transition hover:border-[#20C997] hover:bg-[#20C997]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat History */}
        <div className="mt-5 max-h-96 space-y-3 overflow-y-auto rounded-xl bg-[#F4F6F8] p-4 dark:bg-slate-950">
          {messages.length === 0 ? (
            <p className="text-center text-xs text-slate-500">{t.assistantPage.placeholder}</p>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === "user"
                      ? "bg-[#14213D] text-white"
                      : "border border-slate-200 bg-white text-[#14213D] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <Input
            label=""
            aria-label={t.assistantPage.placeholder}
            placeholder={t.assistantPage.placeholder}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <Button
            type="submit"
            variant="profit"
            loading={asking}
            icon={<Send className="h-4 w-4" />}
          >
            {t.assistantPage.sendBtn}
          </Button>
        </form>
      </Card>
    </div>
  );
}
