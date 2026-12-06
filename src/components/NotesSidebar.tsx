import { useState } from 'react';
import { FilePlus2, Search, Trash2, BookOpen } from 'lucide-react';
import type { NoteBlock, StudyDocument } from '../types/note';
import { countDocumentWords, stripInlineMarkup } from '../utils/exportDoc';

interface NotesSidebarProps {
  documents: StudyDocument[];
  activeDocId: string;
  activeBlocks: NoteBlock[];
  onSelectDoc: (docId: string) => void;
  onCreateDoc: () => void;
  onDeleteDoc: (docId: string) => void;
  onJumpToBlock: (blockId: string) => void;
}

export function NotesSidebar({
  documents,
  activeDocId,
  activeBlocks,
  onSelectDoc,
  onCreateDoc,
  onDeleteDoc,
  onJumpToBlock,
}: NotesSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredDocs = documents.filter((doc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const inTitle = doc.title.toLowerCase().includes(q);
    const inSource = doc.sourceLabel.toLowerCase().includes(q);
    const inBody = doc.blocks.some((b) => b.content.toLowerCase().includes(q));
    return inTitle || inSource || inBody;
  });

  const headings = activeBlocks.filter(
    (b) =>
      (b.type === 'heading1' || b.type === 'heading2' || b.type === 'heading3') &&
      b.content.trim().length > 0
  );

  return (
    <aside
      aria-label="Study documents and outline"
      className="no-print w-full lg:w-[264px] shrink-0 flex flex-col gap-6"
    >
      {/* Documents Section */}
      <div className="bg-white border border-stone-200/90 rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-xs font-semibold text-zinc-500 tracking-wide">
            Study Notes
          </h2>
          <button
            type="button"
            onClick={onCreateDoc}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Note</span>
          </button>
        </div>

        {/* Search Notes */}
        <div className="relative mb-3">
          <Search
            className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="search-notes-input" className="sr-only">
            Search study notes
          </label>
          <input
            id="search-notes-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter notes..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-md text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
          />
        </div>

        {/* Document List */}
        <ul className="space-y-1 max-h-[260px] overflow-y-auto pr-0.5">
          {filteredDocs.length === 0 ? (
            <li className="text-xs text-zinc-400 py-3 text-center">No matching notes</li>
          ) : (
            filteredDocs.map((doc) => {
              const isSelected = doc.id === activeDocId;
              const wordCount = countDocumentWords(doc.blocks);
              const isConfirming = confirmDeleteId === doc.id;

              return (
                <li key={doc.id} className="group">
                  {isConfirming ? (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-red-900">Delete note?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteDoc(doc.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-white rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex items-start justify-between gap-1.5 rounded-lg px-2.5 py-2 transition-colors ${
                        isSelected
                          ? 'bg-stone-100 text-zinc-950'
                          : 'text-zinc-700 hover:bg-stone-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectDoc(doc.id)}
                        className="flex-1 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
                      >
                        <div className="text-sm font-medium truncate">
                          {doc.title.trim() || 'Untitled Note'}
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5 tabular-nums truncate">
                          {wordCount} words · {doc.blocks.length} blocks
                        </div>
                      </button>

                      {documents.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(doc.id)}
                          aria-label={`Delete '${doc.title || 'Untitled Note'}'`}
                          className="opacity-60 group-hover:opacity-100 p-1 text-zinc-400 hover:text-red-600 rounded transition-opacity shrink-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-blue-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })
          )}
        </ul>
      </div>

      {/* Live Document Outline */}
      <div className="bg-white border border-stone-200/90 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
          <h2 className="text-xs font-semibold text-zinc-500 tracking-wide">
            Outline
          </h2>
        </div>

        {headings.length === 0 ? (
          <p className="text-xs text-zinc-400 leading-relaxed">
            Say <span className="font-mono-code text-zinc-600">&ldquo;Heading ...&rdquo;</span> or{' '}
            <span className="font-mono-code text-zinc-600">&ldquo;Subheading ...&rdquo;</span> to build your table of contents automatically.
          </p>
        ) : (
          <nav aria-label="Document outline">
            <ul className="space-y-1">
              {headings.map((heading) => (
                <li key={heading.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToBlock(heading.id)}
                    className={`w-full text-left py-1 rounded hover:bg-stone-50 hover:text-blue-700 transition-colors truncate focus-visible:outline-2 focus-visible:outline-blue-700 ${
                      heading.type === 'heading1'
                        ? 'text-xs font-semibold text-zinc-900 px-1.5'
                        : heading.type === 'heading2'
                          ? 'text-xs font-medium text-zinc-600 pl-4 pr-1.5'
                          : 'text-xs text-zinc-500 pl-6 pr-1.5'
                    }`}
                  >
                    {stripInlineMarkup(heading.content)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </aside>
  );
}
