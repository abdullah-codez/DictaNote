import { useState, useRef, useEffect } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Pencil,
  Check,
  Plus,
  Mic,
  Bold,
  Italic,
  Highlighter,
  Underline,
} from 'lucide-react';
import type { BlockType, NoteBlock, StudyDocument } from '../types/note';
import { InlineRichText } from './InlineRichText';
import { countDocumentWords } from '../utils/exportDoc';

interface ManuscriptEditorProps {
  doc: StudyDocument;
  activeBlockId: string | null;
  interimTranscript: string;
  isListening: boolean;
  onSelectBlock: (blockId: string) => void;
  onUpdateTitle: (title: string) => void;
  onUpdateSource: (sourceLabel: string) => void;
  onUpdateBlock: (blockId: string, patch: Partial<Pick<NoteBlock, 'type' | 'content'>>) => void;
  onDeleteBlock: (blockId: string) => void;
  onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
  onAddBlock: (type: BlockType) => void;
  onStartDictation: () => void;
  onRunQuickSample: (phrase: string) => void;
}

const BLOCK_TYPE_OPTIONS: Array<{ value: BlockType; label: string }> = [
  { value: 'heading1', label: 'Heading 1' },
  { value: 'heading2', label: 'Subheading' },
  { value: 'heading3', label: 'Section H3' },
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'bullet', label: 'Bullet' },
  { value: 'numbered', label: 'Numbered' },
  { value: 'callout', label: 'Key Takeaway' },
  { value: 'code', label: 'Formula / Code' },
  { value: 'divider', label: 'Divider' },
];

export function ManuscriptEditor({
  doc,
  activeBlockId,
  interimTranscript,
  isListening,
  onSelectBlock,
  onUpdateTitle,
  onUpdateSource,
  onUpdateBlock,
  onDeleteBlock,
  onMoveBlock,
  onAddBlock,
  onStartDictation,
  onRunQuickSample,
}: ManuscriptEditorProps) {
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editingBlockId && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [editingBlockId]);

  const wordCount = countDocumentWords(doc.blocks);
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const wrapSelection = (block: NoteBlock, open: string, close: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) return;
    const before = block.content.slice(0, start);
    const selected = block.content.slice(start, end);
    const after = block.content.slice(end);
    onUpdateBlock(block.id, { content: `${before}${open}${selected}${close}${after}` });
  };

  // Compute sequential numbered indices for numbered blocks
  const numberedRanks: Record<string, number> = {};
  let runningNum = 0;
  for (const b of doc.blocks) {
    if (b.type === 'numbered') {
      runningNum += 1;
      numberedRanks[b.id] = runningNum;
    } else {
      runningNum = 0;
    }
  }

  return (
    <article
      aria-label="Study manuscript"
      className="print-only-surface bg-white border border-stone-200/90 rounded-xl px-6 sm:px-10 py-8 min-h-[600px]"
    >
      {/* Document Header */}
      <header className="pb-6 mb-6 border-b border-stone-200/80">
        <label htmlFor="doc-title-input" className="sr-only">
          Document title
        </label>
        <input
          id="doc-title-input"
          type="text"
          value={doc.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          placeholder="Untitled Study Notes"
          className="w-full font-display text-xl sm:text-[32px] leading-tight font-semibold tracking-tight text-zinc-950 placeholder:text-zinc-300 bg-transparent focus:outline-none truncate sm:overflow-visible"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="doc-source-input" className="sr-only">
              Source document or chapter
            </label>
            <input
              id="doc-source-input"
              type="text"
              value={doc.sourceLabel}
              onChange={(e) => onUpdateSource(e.target.value)}
              placeholder="Add source document, book chapter, or lecture reference..."
              className="w-full text-sm text-zinc-500 placeholder:text-zinc-400 bg-transparent focus:outline-none focus:text-zinc-800"
            />
          </div>

          <div className="no-print text-xs text-zinc-400 tabular-nums whitespace-nowrap">
            <span>{wordCount} words</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{doc.blocks.length} blocks</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{readMinutes} min review</span>
          </div>
        </div>
      </header>

      {/* Blocks Canvas */}
      {doc.blocks.length === 0 ? (
        <div className="py-12 px-4 text-center max-w-lg mx-auto">
          <h2 className="font-display text-xl font-semibold text-zinc-900 text-balance">
            Your blank revision sheet is ready
          </h2>
          <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
            Click <strong className="font-medium text-zinc-800">Start Dictation</strong> and speak your
            understanding aloud, or type a spoken phrase in the command bar above.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onStartDictation}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>Start Dictation</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onRunQuickSample(
                  'Heading Core Concept Overview paragraph Explain what you just understood in your own words period'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-zinc-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Insert Starter Example</span>
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div>
              <div className="font-mono-code text-xs text-blue-700">“Heading …”</div>
              <p className="text-xs text-zinc-500 mt-1">Starts a titled section immediately.</p>
            </div>
            <div>
              <div className="font-mono-code text-xs text-blue-700">“Bullet point …”</div>
              <p className="text-xs text-zinc-500 mt-1">Captures crisp key facts without typing.</p>
            </div>
            <div>
              <div className="font-mono-code text-xs text-blue-700">“Bold [word]”</div>
              <p className="text-xs text-zinc-500 mt-1">Emphasizes a term you just explained.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5" data-testid="manuscript-blocks">
          {doc.blocks.map((block, index) => {
            const isActive = block.id === activeBlockId;
            const isEditing = block.id === editingBlockId;
            const topSpace =
              index > 0 && (block.type === 'heading1' || block.type === 'heading2')
                ? 'mt-4'
                : index > 0 && block.type === 'callout'
                  ? 'mt-3'
                  : '';

            return (
              <div
                key={block.id}
                id={`block-${block.id}`}
                data-block-type={block.type}
                onClick={() => onSelectBlock(block.id)}
                className={`group relative rounded-lg transition-colors px-3 py-1.5 -mx-3 ${topSpace} ${
                  isActive
                    ? 'bg-blue-50/45 ring-1 ring-blue-200/80'
                    : 'hover:bg-stone-50/80'
                }`}
              >
                {/* Floating Block Actions (overlaid top-right on hover/active so vertical rhythm stays crisp) */}
                <div
                  className={`no-print absolute right-2 -top-3.5 z-10 flex items-center gap-0.5 bg-white border border-stone-200 shadow-xs rounded-md px-1 py-0.5 transition-opacity ${
                    isActive || isEditing
                      ? 'opacity-100 pointer-events-auto'
                      : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
                  }`}
                >
                  <label htmlFor={`type-${block.id}`} className="sr-only">
                    Block type
                  </label>
                  <select
                    id={`type-${block.id}`}
                    value={block.type}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      onUpdateBlock(block.id, { type: e.target.value as BlockType })
                    }
                    className="text-[11px] font-medium text-zinc-600 bg-white border border-stone-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-blue-600"
                  >
                    {BLOCK_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {block.type !== 'divider' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingBlockId(isEditing ? null : block.id);
                      }}
                      aria-label={isEditing ? 'Finish editing block' : 'Edit block text'}
                      className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-white rounded"
                    >
                      {isEditing ? (
                        <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                      ) : (
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(block.id, 'up');
                    }}
                    aria-label="Move block up"
                    className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-white disabled:opacity-30 rounded"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={index === doc.blocks.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(block.id, 'down');
                    }}
                    aria-label="Move block down"
                    className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-white disabled:opacity-30 rounded"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (editingBlockId === block.id) setEditingBlockId(null);
                      onDeleteBlock(block.id);
                    }}
                    aria-label={`Delete block ${index + 1}`}
                    className="p-1 text-zinc-400 hover:text-red-600 hover:bg-white rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Block Content */}
                {block.type === 'divider' ? (
                  <hr className="border-t border-stone-200 my-2" />
                ) : isEditing ? (
                  <div onClick={(e) => e.stopPropagation()} className="space-y-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => wrapSelection(block, '**', '**')}
                        aria-label="Bold selected text"
                        title="Select text then click to Bold"
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 bg-stone-100 hover:bg-stone-200 rounded"
                      >
                        <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => wrapSelection(block, '*', '*')}
                        aria-label="Italicize selected text"
                        title="Select text then click to Italicize"
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 bg-stone-100 hover:bg-stone-200 rounded"
                      >
                        <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => wrapSelection(block, '==', '==')}
                        aria-label="Highlight selected text"
                        title="Select text then click to Highlight"
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 bg-stone-100 hover:bg-stone-200 rounded"
                      >
                        <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => wrapSelection(block, '__', '__')}
                        aria-label="Underline selected text"
                        title="Select text then click to Underline"
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 bg-stone-100 hover:bg-stone-200 rounded"
                      >
                        <Underline className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="text-[11px] text-zinc-400 ml-2">
                        Highlight text to format · Esc to close
                      </span>
                    </div>
                    <textarea
                      ref={textareaRef}
                      rows={Math.max(2, Math.ceil(block.content.length / 80))}
                      value={block.content}
                      onChange={(e) => onUpdateBlock(block.id, { content: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setEditingBlockId(null);
                        }
                      }}
                      className="w-full p-2.5 text-sm leading-relaxed text-zinc-900 bg-white border border-blue-400 rounded-lg focus:outline-none"
                    />
                  </div>
                ) : (
                  <div
                    onDoubleClick={() => setEditingBlockId(block.id)}
                    className="cursor-text"
                  >
                    {block.type === 'heading1' && (
                      <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 pt-2 pb-0.5 text-balance">
                        {block.content ? (
                          <InlineRichText content={block.content} />
                        ) : (
                          <span className="text-zinc-300 font-normal">Speak heading title…</span>
                        )}
                      </h1>
                    )}

                    {block.type === 'heading2' && (
                      <h2 className="font-display text-xl font-semibold tracking-tight text-zinc-900 pt-2 text-balance">
                        {block.content ? (
                          <InlineRichText content={block.content} />
                        ) : (
                          <span className="text-zinc-300 font-normal">Speak subheading…</span>
                        )}
                      </h2>
                    )}

                    {block.type === 'heading3' && (
                      <h3 className="text-base font-semibold text-zinc-900 pt-1">
                        {block.content ? (
                          <InlineRichText content={block.content} />
                        ) : (
                          <span className="text-zinc-300 font-normal">Speak section heading…</span>
                        )}
                      </h3>
                    )}

                    {block.type === 'paragraph' && (
                      <p className="text-[15.5px] leading-[1.7] text-zinc-800 max-w-[70ch]">
                        {block.content ? (
                          <InlineRichText content={block.content} />
                        ) : (
                          <span className="text-zinc-300">Speak your explanation…</span>
                        )}
                      </p>
                    )}

                    {block.type === 'bullet' && (
                      <div className="flex items-start gap-3 pl-2 max-w-[70ch]">
                        <span
                          aria-hidden="true"
                          className="mt-[10px] w-1.5 h-1.5 rounded-full bg-zinc-500 shrink-0"
                        />
                        <p className="text-[15.5px] leading-[1.65] text-zinc-800 flex-1">
                          {block.content ? (
                            <InlineRichText content={block.content} />
                          ) : (
                            <span className="text-zinc-300">Speak bullet point…</span>
                          )}
                        </p>
                      </div>
                    )}

                    {block.type === 'numbered' && (
                      <div className="flex items-start gap-3 pl-1 max-w-[70ch]">
                        <span className="font-mono-code text-xs font-medium text-zinc-500 mt-[5px] w-5 text-right shrink-0">
                          {numberedRanks[block.id]}.
                        </span>
                        <p className="text-[15.5px] leading-[1.65] text-zinc-800 flex-1">
                          {block.content ? (
                            <InlineRichText content={block.content} />
                          ) : (
                            <span className="text-zinc-300">Speak numbered step…</span>
                          )}
                        </p>
                      </div>
                    )}

                    {block.type === 'callout' && (
                      <div className="bg-stone-50 border border-stone-200/90 rounded-lg px-4 py-3 my-1 max-w-[70ch]">
                        <div className="text-xs font-semibold text-blue-800 mb-1">
                          Key Takeaway
                        </div>
                        <p className="text-[15px] leading-[1.6] text-zinc-800">
                          {block.content ? (
                            <InlineRichText content={block.content} />
                          ) : (
                            <span className="text-zinc-400">Speak key takeaway…</span>
                          )}
                        </p>
                      </div>
                    )}

                    {block.type === 'code' && (
                      <pre className="font-mono-code text-[13.5px] leading-relaxed bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 overflow-x-auto text-zinc-900">
                        {block.content || (
                          <span className="text-zinc-400">Speak formula or expression…</span>
                        )}
                      </pre>
                    )}
                  </div>
                )}

                {/* Live Interim Speech Ghost Preview on the Active Block */}
                {isActive && isListening && interimTranscript && (
                  <p className="mt-1.5 text-sm italic text-blue-700/80">
                    {interimTranscript}…
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle Bottom Manual Add Bar */}
      <footer className="no-print mt-8 pt-5 border-t border-stone-100 flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-400 mr-1">Insert block:</span>
        {(
          [
            ['heading1', 'Heading'],
            ['heading2', 'Subheading'],
            ['paragraph', 'Paragraph'],
            ['bullet', 'Bullet'],
            ['numbered', 'Numbered'],
            ['callout', 'Takeaway'],
            ['code', 'Formula'],
          ] as Array<[BlockType, string]>
        ).map(([type, label]) => (
          <button
            key={type}
            type="button"
            onClick={() => onAddBlock(type)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-stone-100 rounded-md transition-colors whitespace-nowrap"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </footer>
    </article>
  );
}
