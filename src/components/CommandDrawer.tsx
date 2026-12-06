import { ArrowRight, BookMarked } from 'lucide-react';
import type { VoiceActionLog } from '../types/note';

interface CommandDrawerProps {
  recentLogs: VoiceActionLog[];
  onQuickTrigger: (utterance: string) => void;
  onOpenManual: () => void;
}

const QUICK_COMMANDS: Array<{ spoken: string; desc: string; sample: string }> = [
  { spoken: 'Heading [title]', desc: 'Main H1 section', sample: 'Heading Key Concept' },
  { spoken: 'Subheading [title]', desc: 'Secondary H2', sample: 'Subheading Supporting Mechanism' },
  { spoken: 'Paragraph [text]', desc: 'Prose explanation', sample: 'Paragraph ' },
  { spoken: 'Bullet point [text]', desc: 'Bulleted fact', sample: 'Bullet point ' },
  { spoken: 'Numbered point [text]', desc: 'Sequential step', sample: 'Numbered point ' },
  { spoken: 'Key takeaway [text]', desc: 'Revision callout', sample: 'Key takeaway ' },
  { spoken: 'Bold [word]', desc: 'Bold existing or new term', sample: 'Bold last word' },
  { spoken: 'Highlight [word]', desc: 'Mark for Recall Blur', sample: 'Highlight last word' },
  { spoken: 'Scratch that', desc: 'Remove last sentence', sample: 'Scratch that' },
  { spoken: 'Undo / Stop listening', desc: 'Hands-free control', sample: 'Undo' },
];

export function CommandDrawer({
  recentLogs,
  onQuickTrigger,
  onOpenManual,
}: CommandDrawerProps) {
  return (
    <aside
      aria-label="Voice command quick reference"
      className="no-print w-full xl:w-[272px] shrink-0 flex flex-col gap-5"
    >
      {/* Quick Voice Commands */}
      <div className="bg-white border border-stone-200/90 rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-xs font-semibold text-zinc-500 tracking-wide">
            Voice Commands
          </h2>
          <button
            type="button"
            onClick={onOpenManual}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Full Manual</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>

        <ul className="divide-y divide-stone-100">
          {QUICK_COMMANDS.map((cmd) => (
            <li key={cmd.spoken} className="py-2 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => onQuickTrigger(cmd.sample)}
                title={`Click to trigger "${cmd.sample.trim()}"`}
                className="w-full text-left group focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
              >
                <div className="font-mono-code text-xs font-medium text-zinc-900 group-hover:text-blue-700 transition-colors">
                  “{cmd.spoken}”
                </div>
                <div className="text-[11.5px] text-zinc-500 mt-0.5">{cmd.desc}</div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Recent Spoken Utterances */}
      <div className="bg-white border border-stone-200/90 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <BookMarked className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
          <h2 className="text-xs font-semibold text-zinc-500 tracking-wide">
            Recent Voice Log
          </h2>
        </div>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-zinc-400 leading-relaxed">
            Your spoken commands and recognized formatting actions will appear here for quick confirmation.
          </p>
        ) : (
          <ul className="space-y-2.5 max-h-[220px] overflow-y-auto pr-0.5">
            {recentLogs.slice(0, 8).map((entry) => (
              <li key={entry.id} className="text-xs border-b border-stone-100 pb-2 last:border-0 last:pb-0">
                <div className="font-medium text-blue-800">{entry.commandSummary}</div>
                <div className="text-zinc-600 mt-0.5 line-clamp-2">
                  “{entry.spokenText}”
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
