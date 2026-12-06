import { useState } from 'react';
import { parseInlineTokens } from '../utils/exportDoc';

interface InlineRichTextProps {
  content: string;
  recallMode?: boolean;
  revealedAll?: boolean;
}

export function InlineRichText({
  content,
  recallMode = false,
  revealedAll = false,
}: InlineRichTextProps) {
  const [revealedIndices, setRevealedIndices] = useState<Record<number, boolean>>({});
  const tokens = parseInlineTokens(content);

  const toggleReveal = (index: number) => {
    setRevealedIndices((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <>
      {tokens.map((token, idx) => {
        const isRecallTerm = recallMode && (token.type === 'bold' || token.type === 'highlight');
        if (isRecallTerm) {
          const isRevealed = revealedAll || Boolean(revealedIndices[idx]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleReveal(idx)}
              data-revealed={isRevealed ? 'true' : 'false'}
              title={isRevealed ? 'Click to hide term' : 'Click to reveal term'}
              className="recall-masked inline font-semibold align-baseline text-left focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {token.value}
            </button>
          );
        }

        switch (token.type) {
          case 'bold':
            return (
              <strong key={idx} className="font-semibold text-zinc-950">
                {token.value}
              </strong>
            );
          case 'italic':
            return (
              <em key={idx} className="italic text-zinc-800">
                {token.value}
              </em>
            );
          case 'highlight':
            return (
              <mark
                key={idx}
                className="bg-amber-100/90 text-zinc-950 px-1 py-0.5 rounded-[3px] font-medium"
              >
                {token.value}
              </mark>
            );
          case 'underline':
            return (
              <span key={idx} className="underline decoration-zinc-400 underline-offset-[3px]">
                {token.value}
              </span>
            );
          case 'code':
            return (
              <code
                key={idx}
                className="font-mono-code text-[0.88em] bg-stone-100 border border-stone-200 px-1.5 py-0.5 rounded text-zinc-900"
              >
                {token.value}
              </code>
            );
          default:
            return <span key={idx}>{token.value}</span>;
        }
      })}
    </>
  );
}
