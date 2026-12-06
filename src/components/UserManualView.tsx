import { useState } from 'react';
import { ArrowLeft, Search, Play, Mic, Keyboard, FileOutput, ShieldCheck } from 'lucide-react';
import { VOICE_COMMAND_CATALOG, type VoiceCommandDoc } from '../data/sampleNotes';

interface UserManualViewProps {
  onBackToWorkspace: () => void;
  onTryCommandInWorkspace: (utterance: string) => void;
}

const CATEGORIES: Array<'All' | VoiceCommandDoc['category']> = [
  'All',
  'Structure',
  'Inline Formatting',
  'Punctuation',
  'Editing & Control',
];

export function UserManualView({
  onBackToWorkspace,
  onTryCommandInWorkspace,
}: UserManualViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | VoiceCommandDoc['category']>('All');
  const [query, setQuery] = useState('');

  const filteredCommands = VOICE_COMMAND_CATALOG.filter((cmd) => {
    const matchesCat = selectedCategory === 'All' || cmd.category === selectedCategory;
    const q = query.trim().toLowerCase();
    if (!q) return matchesCat;
    return (
      matchesCat &&
      (cmd.spokenCommand.toLowerCase().includes(q) ||
        cmd.aliases.toLowerCase().includes(q) ||
        cmd.effect.toLowerCase().includes(q) ||
        cmd.exampleUtterance.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="pb-6 mb-8 border-b border-stone-200">
        <button
          type="button"
          onClick={onBackToWorkspace}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Workspace</span>
        </button>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 text-balance">
          DictaNote User Manual
        </h1>
        <p className="text-base text-zinc-600 mt-2 max-w-[68ch] leading-relaxed">
          A complete guide to speaking structured, revision-ready study notes hands-free while reading
          dense documents across side-by-side windows.
        </p>
      </div>

      {/* Section 1: Dual-Window Study Workflow */}
      <section className="mb-12" aria-labelledby="manual-workflow">
        <h2 id="manual-workflow" className="font-display text-2xl font-semibold text-zinc-950 mb-4">
          01. The Dual-Window Study Workflow
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-stone-200/90 rounded-xl p-5">
            <div className="font-mono-code text-xs font-medium text-blue-700 mb-2">Step 1</div>
            <h3 className="text-base font-semibold text-zinc-900">Keep Your Reading Flow</h3>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              Keep your main document explainer and concept-clarification window open. Dock DictaNote on
              the edge of your screen or behind them, and turn on <strong className="font-medium text-zinc-900">Start Dictation</strong> (or press{' '}
              <span className="font-mono-code text-xs bg-stone-100 px-1 py-0.5 rounded">Alt+M</span>).
            </p>
          </div>

          <div className="bg-white border border-stone-200/90 rounded-xl p-5">
            <div className="font-mono-code text-xs font-medium text-blue-700 mb-2">Step 2</div>
            <h3 className="text-base font-semibold text-zinc-900">Speak the Structure, Then Explain</h3>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              As soon as a tricky concept clicks, say <span className="font-mono-code text-xs text-zinc-900">“Heading …”</span>,{' '}
              <span className="font-mono-code text-xs text-zinc-900">“Paragraph …”</span>, or{' '}
              <span className="font-mono-code text-xs text-zinc-900">“Bullet point …”</span> and explain it aloud in your own words.
              Subtle audio chimes confirm each command without you looking away.
            </p>
          </div>

          <div className="bg-white border border-stone-200/90 rounded-xl p-5">
            <div className="font-mono-code text-xs font-medium text-blue-700 mb-2">Step 3</div>
            <h3 className="text-base font-semibold text-zinc-900">Revise or Export in One Click</h3>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              Switch to <strong className="font-medium text-zinc-900">Revision</strong> to test yourself with Recall Blur
              on every bolded and highlighted term, or open <strong className="font-medium text-zinc-900">Export</strong> to paste
              cleanly formatted notes straight into Google Docs or Microsoft Word.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Two Ways to Speak Commands */}
      <section className="mb-12" aria-labelledby="manual-speaking-styles">
        <h2 id="manual-speaking-styles" className="font-display text-2xl font-semibold text-zinc-950 mb-4">
          02. Three Natural Ways to Dictate
        </h2>
        <div className="bg-white border border-stone-200/90 rounded-xl divide-y divide-stone-100">
          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-zinc-900">1. Command + Content in One Breath</h3>
              <p className="text-xs text-zinc-500 mt-1">Fastest for rapid thoughts.</p>
            </div>
            <div className="md:col-span-8 text-sm text-zinc-700 space-y-1.5">
              <p className="font-mono-code text-xs bg-stone-50 border border-stone-200 rounded px-3 py-2 text-zinc-800">
                “Heading Gradient Descent” → creates an H1 titled <strong>Gradient Descent</strong>
              </p>
              <p className="font-mono-code text-xs bg-stone-50 border border-stone-200 rounded px-3 py-2 text-zinc-800">
                “Bullet point Learning rate controls step size” → creates a bullet point immediately
              </p>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-zinc-900">2. Command, Pause, Then Explain</h3>
              <p className="text-xs text-zinc-500 mt-1">Great when thinking aloud.</p>
            </div>
            <div className="md:col-span-8 text-sm text-zinc-700 space-y-1.5">
              <p>
                Say <span className="font-mono-code text-xs bg-stone-100 px-1.5 py-0.5 rounded">“Paragraph”</span> and pause.
                DictaNote opens an active paragraph block. Every sentence you speak afterward appends cleanly to that
                paragraph until you call another block command like{' '}
                <span className="font-mono-code text-xs bg-stone-100 px-1.5 py-0.5 rounded">“Bullet point”</span>.
              </p>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-zinc-900">3. Chained Multi-Command Flow &amp; Retrospective Bold</h3>
              <p className="text-xs text-zinc-500 mt-1">Zero pauses required.</p>
            </div>
            <div className="md:col-span-8 text-sm text-zinc-700 space-y-1.5">
              <p className="font-mono-code text-xs bg-stone-50 border border-stone-200 rounded px-3 py-2 text-zinc-800">
                “Heading Mitosis paragraph Cells split evenly bullet point Prophase starts condensation”
              </p>
              <p className="text-xs text-zinc-600">
                Forgot to bold a term while speaking? Just say{' '}
                <span className="font-mono-code text-zinc-900">“Bold condensation”</span> or{' '}
                <span className="font-mono-code text-zinc-900">“Bold last word”</span> afterward—DictaNote finds that phrase
                in your current block and bolds it automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Complete Interactive Voice Command Reference */}
      <section className="mb-12" aria-labelledby="manual-commands">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div>
            <h2 id="manual-commands" className="font-display text-2xl font-semibold text-zinc-950">
              03. Voice Command Dictionary
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Click <strong className="font-medium text-zinc-800">Try in Note</strong> on any row to execute its example directly in your active document.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="manual-command-search" className="sr-only">
              Search voice commands
            </label>
            <input
              id="manual-command-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search commands (e.g. bold, undo)..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 rounded-lg w-fit mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Command Table */}
        <div className="bg-white border border-stone-200/90 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-xs font-semibold text-zinc-500">
                  <th className="py-3 px-4">Say This</th>
                  <th className="py-3 px-4">Also Recognized</th>
                  <th className="py-3 px-4">What Happens</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filteredCommands.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-zinc-400">
                      No voice commands match “{query}”.
                    </td>
                  </tr>
                ) : (
                  filteredCommands.map((cmd) => (
                    <tr key={cmd.spokenCommand} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono-code text-xs font-medium text-zinc-950">
                          “{cmd.spokenCommand}”
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">{cmd.category}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-zinc-500 max-w-[200px]">
                        {cmd.aliases}
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-zinc-700 leading-relaxed max-w-[300px]">
                        <div>{cmd.effect}</div>
                        <div className="text-[11px] text-zinc-400 mt-1">
                          Example: <span className="italic">“{cmd.exampleUtterance}”</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onTryCommandInWorkspace(cmd.exampleUtterance)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Play className="w-3 h-3" aria-hidden="true" />
                          <span>Try in Note</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Shortcuts, Exports & Mic Setup */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-labelledby="manual-tips">
        <h2 id="manual-tips" className="sr-only">
          Shortcuts, Exports, and Microphone Setup
        </h2>

        <div className="bg-white border border-stone-200/90 rounded-xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 mb-3">
            <Keyboard className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>Keyboard Shortcuts</span>
          </div>
          <ul className="space-y-2 text-xs text-zinc-600">
            <li className="flex items-center justify-between gap-2">
              <span>Toggle Microphone</span>
              <kbd className="font-mono-code bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded text-zinc-800">
                Alt + M
              </kbd>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span>Undo Last Change</span>
              <kbd className="font-mono-code bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded text-zinc-800">
                Ctrl / ⌘ + Z
              </kbd>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span>Redo Change</span>
              <kbd className="font-mono-code bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded text-zinc-800">
                Ctrl / ⌘ + Y
              </kbd>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span>Edit Any Block Manually</span>
              <span className="text-zinc-500">Double-click block</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-stone-200/90 rounded-xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 mb-3">
            <FileOutput className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>Moving to Word &amp; Google Docs</span>
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Open <strong className="font-medium text-zinc-900">Export</strong> in the top bar and click{' '}
            <strong className="font-medium text-zinc-900">Copy for Google Docs / Word</strong>, then press{' '}
            <span className="font-mono-code">Ctrl+V</span> in your document. All heading levels, bullet
            lists, bold terms, and amber highlights transfer cleanly. Or download a native{' '}
            <span className="font-mono-code">.doc</span> or <span className="font-mono-code">.md</span> file.
          </p>
        </div>

        <div className="bg-white border border-stone-200/90 rounded-xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 mb-3">
            <Mic className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>Microphone &amp; Privacy</span>
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Live speech recognition works best in desktop Chrome, Edge, or Safari over HTTPS. When prompted,
            click <strong className="font-medium text-zinc-900">Allow Microphone</strong>. All notes save automatically
            to your browser&rsquo;s local storage so your study sessions stay private and persist across refreshes.
          </p>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center gap-1.5 text-[11.5px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>No external account required — stored locally on your device.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
