import { AlertCircle, BookOpen, ExternalLink, Search, Send } from 'lucide-react';
import { useState } from 'react';
import { queryAssistant } from '../api/client';
import type { AssistantResponse } from '../types/archive';
import { ArchiveStamp } from './auth/ArchiveStamp';
import { PeekingEye } from './MysteryDecor';

interface AIResearchAssistantProps {
  mysterySlug?: string;
  mysteryTitle?: string;
}

export function AIResearchAssistant({ mysterySlug, mysteryTitle }: AIResearchAssistantProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AssistantResponse | null>(null);

  const quickPrompts = mysteryTitle
    ? [
        `What happened in ${mysteryTitle}?`,
        `What is the strongest evidence for ${mysteryTitle}?`,
        `What do scientists believe about ${mysteryTitle}?`,
        `Which theories have been disproven for ${mysteryTitle}?`,
        `Where can I find original documents for ${mysteryTitle}?`,
      ]
    : [
        'What happened in Dyatlov Pass?',
        'What is the strongest evidence for Dark Matter?',
        'What do scientists believe about the Wow! Signal?',
        'Which theories about Atlantis have been disproven?',
        'Where can I find original documents for MH370?',
      ];

  const handleAsk = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setLoading(true);
    try {
      const res = await queryAssistant(trimmed, mysterySlug);
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="AI Research Assistant"
      className="ua-scrapbook-card rounded-lg p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#EFE4CE]/15 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded border border-[#A3E635]/45 bg-[#121D14] text-[#A3E635]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display-weird text-2xl font-bold text-[#F3EDE0]">
                Basement Archivist AI
              </h3>
              <ArchiveStamp label="CITATION BOUND" tone="lime" tilt={-2} />
            </div>
            <p className="font-handwritten text-base text-[#E68A3C]">
              What strange thing are we investigating today? (I only trust real sources.)
            </p>
          </div>
        </div>
        <PeekingEye label="rummaging through boxes..." />
      </div>

      {/* Quick prompt chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void handleAsk(prompt)}
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-1.5 text-left text-xs text-[#CBD5E1] transition-colors hover:border-[#A3E635]/60 hover:text-[#BEF264]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleAsk(question);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            mysteryTitle
              ? `Ask about evidence, theories, or original documents for ${mysteryTitle}...`
              : 'Ask about any indexed investigation or primary source...'
          }
          className="flex-1 rounded border border-[#EFE4CE]/15 bg-[#07070B] px-4 py-2.5 text-sm text-[#F3EDE0] placeholder-[#686E82] focus:border-[#A3E635] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center gap-2 rounded bg-[#A3E635] px-4 py-2.5 text-sm font-bold text-[#07070B] transition-opacity hover:bg-[#BEF264] disabled:opacity-45"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Digging...' : 'Ask'}</span>
        </button>
      </form>

      {/* Grounded Response */}
      {response && (
        <div className="mt-5 space-y-4 rounded-lg border border-[#EFE4CE]/12 bg-[#07070B]/95 p-5">
          <div className="font-typewriter text-[10px] uppercase tracking-widest text-[#A3E635]">
            Archivist Note // I found something in the drawer:
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-[#E3E9F7]">
            {response.answer.split('**').map((part, idx) =>
              idx % 2 === 1 ? (
                <strong key={idx} className="font-semibold text-[#F3EDE0]">
                  {part}
                </strong>
              ) : (
                <span key={idx}>{part}</span>
              )
            )}
          </div>

          {response.missingEvidenceNotice && (
            <div className="flex items-start gap-2 rounded border border-[#E68A3C]/40 bg-[#1F150E] px-3.5 py-2.5 text-xs text-[#F5D69D]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E68A3C]" aria-hidden="true" />
              <span>{response.missingEvidenceNotice}</span>
            </div>
          )}

          <div className="font-typewriter text-[11px] text-[#7D89A8]">{response.confidenceNote}</div>

          {response.citations.length > 0 && (
            <div className="border-t border-dashed border-[#EFE4CE]/12 pt-3">
              <div className="font-typewriter mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Citations ({response.citations.length})
              </div>
              <ul className="space-y-2">
                {response.citations.map((cit) => (
                  <li key={cit.sourceId}>
                    <a
                      href={cit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded border border-[#EFE4CE]/12 bg-[#11101A] px-3 py-2 text-xs transition-colors hover:border-[#A3E635]/50"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#F3EDE0]">{cit.title}</span>
                        <span className="block truncate text-[#9DA3B4]">
                          {cit.authorOrOrg} • {cit.publicationDate} • {cit.recordTier}
                        </span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
