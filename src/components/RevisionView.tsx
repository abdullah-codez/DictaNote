import { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, BookCheck } from 'lucide-react';
import type { StudyDocument } from '../types/note';
import { InlineRichText } from './InlineRichText';
import { countDocumentWords, extractKeyTerms } from '../utils/exportDoc';

interface RevisionViewProps {
  doc: StudyDocument;
  onBackToWorkspace: () => void;
}

export function RevisionView({ doc, onBackToWorkspace }: RevisionViewProps) {
  const [recallBlur, setRecallBlur] = useState(true);
  const [revealAll, setRevealAll] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'takeaways'>('all');

  const keyTerms = extractKeyTerms(doc.blocks);
  const takeaways = doc.blocks.filter((b) => b.type === 'callout' && b.content.trim());
  const wordCount = countDocumentWords(doc.blocks);

  const visibleBlocks =
    filterMode === 'takeaways'
      ? doc.blocks.filter(
          (b) =>
            b.type === 'heading1' ||
            b.type === 'heading2' ||
            b.type === 'callout' ||
            b.content.includes('**') ||
            b.content.includes('==')
        )
      : doc.blocks;

  let runningNum = 0;
  const numberedRanks: Record<string, number> = {};
  for (const b of visibleBlocks) {
    if (b.type === 'numbered') {
      runningNum += 1;
      numberedRanks[b.id] = runningNum;
    } else {
      runningNum = 0;
    }
  }

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8">
      {/* Header Row */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-stone-200">
        <div>
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Workspace</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
            Revision Studio — {doc.title || 'Untitled Note'}
          </h1>
          <p className="text-sm text-zinc-500 mt-1 tabular-nums">
            {wordCount} words · {keyTerms.length} bold &amp; highlighted key terms · {takeaways.length}{' '}
            {takeaways.length === 1 ? 'takeaway' : 'takeaways'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Filter */}
          <div className="inline-flex items-center p-1 bg-stone-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterMode === 'all'
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Full Sheet
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('takeaways')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterMode === 'takeaways'
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Key Points Only
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setRecallBlur((prev) => !prev);
              setRevealAll(false);
            }}
            aria-pressed={recallBlur}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              recallBlur
                ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                : 'bg-white text-zinc-800 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {recallBlur ? (
              <>
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recall Blur: On</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recall Blur: Off</span>
              </>
            )}
          </button>

          {recallBlur && (
            <button
              type="button"
              onClick={() => setRevealAll((prev) => !prev)}
              className="px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-stone-200 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap"
            >
              {revealAll ? 'Hide All Terms' : 'Reveal All'}
            </button>
          )}
        </div>
      </div>

      {/* Main Revision Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reading & Recall Manuscript */}
        <div className="lg:col-span-8 bg-white border border-stone-200/90 rounded-xl px-6 sm:px-9 py-8">
          {recallBlur && keyTerms.length > 0 && (
            <div className="mb-6 pb-4 border-b border-stone-100 text-xs text-zinc-500">
              <strong className="font-semibold text-zinc-800">Active Recall active:</strong> Bolded and
              highlighted terms are masked. Try recalling each term aloud, then hover or click it to check.
            </div>
          )}

          {visibleBlocks.length === 0 ? (
            <div className="py-12 text-center">
              <BookCheck className="w-8 h-8 text-zinc-300 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-zinc-700">No revision content yet</p>
              <p className="text-xs text-zinc-500 mt-1">
                Dictate notes and use “Bold [term]”, “Highlight [term]”, or “Key takeaway” to populate Revision Studio.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleBlocks.map((block) => {
                if (block.type === 'divider') {
                  return <hr key={block.id} className="border-t border-stone-200 my-4" />;
                }
                if (block.type === 'heading1') {
                  return (
                    <h2 key={block.id} className="font-display text-2xl font-semibold text-zinc-950 pt-2">
                      <InlineRichText
                        content={block.content}
                        recallMode={recallBlur}
                        revealedAll={revealAll}
                      />
                    </h2>
                  );
                }
                if (block.type === 'heading2') {
                  return (
                    <h3 key={block.id} className="font-display text-xl font-semibold text-zinc-900 pt-2">
                      <InlineRichText
                        content={block.content}
                        recallMode={recallBlur}
                        revealedAll={revealAll}
                      />
                    </h3>
                  );
                }
                if (block.type === 'heading3') {
                  return (
                    <h4 key={block.id} className="text-base font-semibold text-zinc-900 pt-1">
                      <InlineRichText
                        content={block.content}
                        recallMode={recallBlur}
                        revealedAll={revealAll}
                      />
                    </h4>
                  );
                }
                if (block.type === 'bullet') {
                  return (
                    <div key={block.id} className="flex items-start gap-3 pl-2">
                      <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 rounded-full bg-zinc-500 shrink-0" />
                      <p className="text-[15.5px] leading-[1.7] text-zinc-800">
                        <InlineRichText
                          content={block.content}
                          recallMode={recallBlur}
                          revealedAll={revealAll}
                        />
                      </p>
                    </div>
                  );
                }
                if (block.type === 'numbered') {
                  return (
                    <div key={block.id} className="flex items-start gap-3 pl-1">
                      <span className="font-mono-code text-xs text-zinc-500 mt-1.5 w-5 text-right shrink-0">
                        {numberedRanks[block.id]}.
                      </span>
                      <p className="text-[15.5px] leading-[1.7] text-zinc-800">
                        <InlineRichText
                          content={block.content}
                          recallMode={recallBlur}
                          revealedAll={revealAll}
                        />
                      </p>
                    </div>
                  );
                }
                if (block.type === 'callout') {
                  return (
                    <div key={block.id} className="bg-stone-50 border border-stone-200 rounded-lg px-4 py-3">
                      <div className="text-xs font-semibold text-blue-800 mb-1">Key Takeaway</div>
                      <p className="text-[15px] leading-[1.65] text-zinc-800">
                        <InlineRichText
                          content={block.content}
                          recallMode={recallBlur}
                          revealedAll={revealAll}
                        />
                      </p>
                    </div>
                  );
                }
                if (block.type === 'code') {
                  return (
                    <pre
                      key={block.id}
                      className="font-mono-code text-sm bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 overflow-x-auto text-zinc-900"
                    >
                      {block.content}
                    </pre>
                  );
                }
                return (
                  <p key={block.id} className="text-[15.5px] leading-[1.7] text-zinc-800">
                    <InlineRichText
                      content={block.content}
                      recallMode={recallBlur}
                      revealedAll={revealAll}
                    />
                  </p>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Glossary / Key Terms Index */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-stone-200/90 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-zinc-500 tracking-wide mb-3">
              Key Terms Index ({keyTerms.length})
            </h2>
            {keyTerms.length === 0 ? (
              <p className="text-xs text-zinc-400 leading-relaxed">
                Say <span className="font-mono-code text-zinc-600">“Bold [term]”</span> or{' '}
                <span className="font-mono-code text-zinc-600">“Highlight [term]”</span> while dictating to collect
                testable vocabulary here.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {keyTerms.map((item, i) => (
                  <li key={`${item.term}-${i}`} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-900">
                      <InlineRichText
                        content={item.style === 'highlight' ? `==${item.term}==` : `**${item.term}**`}
                        recallMode={recallBlur}
                        revealedAll={revealAll}
                      />
                    </span>
                    <span className="text-[11px] text-zinc-400 shrink-0">
                      {item.style === 'highlight' ? 'Highlighted' : 'Bold'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-stone-200/90 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-zinc-500 tracking-wide mb-3">
              Pinned Takeaways ({takeaways.length})
            </h2>
            {takeaways.length === 0 ? (
              <p className="text-xs text-zinc-400 leading-relaxed">
                Say <span className="font-mono-code text-zinc-600">“Key takeaway …”</span> after mastering a tricky
                section to pin its distilled summary here.
              </p>
            ) : (
              <ul className="space-y-3">
                {takeaways.map((t) => (
                  <li key={t.id} className="text-xs leading-relaxed text-zinc-700 bg-stone-50 border border-stone-200/80 rounded-lg p-3">
                    <InlineRichText
                      content={t.content}
                      recallMode={recallBlur}
                      revealedAll={revealAll}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
