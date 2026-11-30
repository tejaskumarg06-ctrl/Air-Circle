import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Send, ShieldCheck, Sparkles, User } from 'lucide-react';
import type {
  AiExplainResponse,
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types';
import { askAirCircleAiApi } from '../services/api';

interface AiAssistantPageProps {
  location: LocationResult;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}

const SUGGESTED_QUESTIONS = [
  "Why is today's air-quality condition concerning?",
  'Why is outdoor exercise not recommended under current conditions?',
  "How can I improve my household's indoor-air practices?",
  'What does PM2.5 mean?',
  'What should our school communicate to parents?',
  'What can our apartment community do this week?',
];

export function AiAssistantPage({
  location,
  forecast,
  observations,
}: AiAssistantPageProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{ q: string; res: AiExplainResponse }>>([]);
  const inputId = useId();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading]);

  async function submitQuestion(qText: string) {
    const trimmed = qText.trim();
    if (trimmed.length < 3 || loading) return;
    setLoading(true);
    setError(null);
    setQuestion('');
    try {
      const res = await askAirCircleAiApi({
        question: trimmed,
        locationName: location.name,
        forecast,
        observations,
      });
      setMessages((prev) => [...prev, { q: trimmed, res }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get explanation.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(idx: number, res: AiExplainResponse) {
    const text = `${res.answer}\n\nKey Points:\n${res.keyPoints.map((k) => `- ${k}`).join('\n')}\n\nSources: ${res.sources.join(', ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0F292E]">AirCircle AI Assistant</h2>
          <p className="text-sm text-[#526D73]">
            Conversational environmental assistant for {location.name} — structured, source-grounded, and honest about uncertainty.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F292E] hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New Chat
          </button>
        )}
      </div>

      {/* Chat Thread */}
      <div className="space-y-5">
        {messages.length === 0 && !loading && (
          <div data-animate="card" className="air-card rounded-2xl p-6 text-center sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0D4F56] to-[#1E8E6E] text-white shadow-sm">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#0F292E]">
              How can AirCircle AI help you today?
            </h3>
            <p className="mx-auto mt-1 max-w-lg text-xs text-[#526D73]">
              Ask anything about {location.name}&apos;s PM2.5/PM10 levels, outdoor exercise, school notices, N95 masks, indoor air, or CPCB AQI rules.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTED_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => submitQuestion(sq)}
                  className="rounded-full border border-slate-200 bg-[#F6F9F9] px-3.5 py-2 text-xs font-medium text-[#0F292E] transition hover:border-[#0F6B73] hover:bg-[#E6F4F4]"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((item, idx) => (
          <div key={idx} className="space-y-3">
            {/* User Bubble */}
            <div className="flex justify-end">
              <div className="flex max-w-[85%] items-start gap-2.5 rounded-2xl rounded-tr-sm bg-[#0D4F56] px-4 py-3 text-sm text-white shadow-sm">
                <p className="leading-relaxed">{item.q}</p>
                <User className="mt-0.5 h-4 w-4 shrink-0 text-teal-200" aria-hidden="true" />
              </div>
            </div>

            {/* Assistant Bubble */}
            <article className="air-card space-y-3 rounded-2xl rounded-tl-sm p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#0D4F56]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#0F292E]">AirCircle AI</span>
                  <span className="rounded-full bg-[#F6F9F9] px-2.5 py-0.5 text-[11px] font-medium text-[#526D73]">
                    {item.res.usedFallback ? 'Grounded Policy Explainer' : 'Gemini Structured'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(idx, item.res)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#526D73] hover:bg-slate-100 hover:text-[#0F292E]"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1E8E6E]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="whitespace-pre-line text-sm leading-relaxed text-[#0F292E]">
                {item.res.answer}
              </div>

              <div className="rounded-xl bg-[#F6F9F9] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#526D73]">
                  Key Takeaways
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[#0F292E]">
                  {item.res.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-amber-950">
                  <p className="font-semibold">Uncertainty & Scope</p>
                  <p className="mt-1">{item.res.uncertaintyNote}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[#526D73]">
                  <p className="font-semibold text-[#0F292E]">Supporting Sources</p>
                  <p className="mt-1">{item.res.sources.join(' • ')}</p>
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-[#526D73]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F6B73]" aria-hidden="true" />
                {item.res.medicalDisclaimer}
              </p>
            </article>
          </div>
        ))}

        {loading && (
          <div className="air-card flex items-center gap-3 rounded-2xl p-4 text-xs font-medium text-[#526D73]">
            <Sparkles className="h-4 w-4 animate-spin text-[#0F6B73]" aria-hidden="true" />
            Analyzing {location.name}&apos;s environmental data...
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        data-animate="card"
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(question);
        }}
        className="air-card sticky bottom-4 rounded-2xl p-3 shadow-lg"
      >
        <label htmlFor={inputId} className="sr-only">
          Ask AirCircle AI a question
        </label>
        <div className="flex items-center gap-2">
          <input
            id={inputId}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`Ask AirCircle AI about ${location.name}'s air quality, masks, exercise, or schools...`}
            className="flex-1 rounded-xl border border-slate-200 bg-[#F6F9F9] px-4 py-2.5 text-sm text-[#0F292E] placeholder:text-slate-400 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || question.trim().length < 3}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D4F56] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F6B73] disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
