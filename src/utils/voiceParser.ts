import type { BlockType, DictationPreferences, NoteBlock, ParserResult } from '../types/note';

let idCounter = 0;

export function createBlockId(): string {
  idCounter += 1;
  return `blk_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

const DEFAULT_PREFS: DictationPreferences = {
  language: 'en-US',
  soundCues: true,
  autoCapitalize: true,
  autoPunctuate: true,
  continuousMode: true,
};

interface BlockCommandSpec {
  type: BlockType;
  label: string;
  phrases: string[];
  singleWord?: boolean;
}

const BLOCK_COMMANDS: BlockCommandSpec[] = [
  {
    type: 'heading1',
    label: 'Heading 1',
    phrases: ['main heading', 'heading one', 'heading 1', 'new heading', 'heading'],
  },
  {
    type: 'heading2',
    label: 'Subheading',
    phrases: ['heading two', 'heading 2', 'sub heading', 'subheading'],
  },
  {
    type: 'heading3',
    label: 'Section Heading',
    phrases: ['heading three', 'heading 3', 'small heading', 'section heading'],
  },
  {
    type: 'paragraph',
    label: 'Paragraph',
    phrases: ['new paragraph', 'paragraph'],
  },
  {
    type: 'bullet',
    label: 'Bullet Point',
    phrases: ['new bullet point', 'bullet point', 'new bullet', 'bullet'],
  },
  {
    type: 'numbered',
    label: 'Numbered Point',
    phrases: ['numbered point', 'numbered item', 'numbered list', 'number point', 'next step'],
  },
  {
    type: 'callout',
    label: 'Key Takeaway',
    phrases: ['key takeaway', 'important note', 'takeaway', 'callout', 'quote'],
  },
  {
    type: 'code',
    label: 'Formula / Code',
    phrases: ['code block', 'formula'],
  },
  {
    type: 'divider',
    label: 'Divider',
    phrases: ['horizontal line', 'section break', 'divider'],
  },
];

// Words that strongly suggest a following single-word keyword is normal English prose, not a command
const PROSE_PRECEDERS = new Set([
  'the',
  'a',
  'an',
  'this',
  'that',
  'these',
  'those',
  'each',
  'every',
  'one',
  'my',
  'your',
  'our',
  'its',
  'their',
  'his',
  'her',
  'in',
  'of',
  'with',
  'about',
  'for',
  'to',
  'from',
  'as',
  'like',
  'into',
  'on',
  'at',
  'by',
  'is',
  'are',
  'was',
  'were',
  'has',
  'have',
  'had',
  'same',
  'previous',
  'first',
  'second',
  'third',
  'last',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function titleCaseHeading(text: string): string {
  const minor = new Set([
    'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into',
    'nor', 'of', 'on', 'or', 'over', 'per', 'the', 'to', 'up', 'via', 'with',
  ]);
  const words = text.trim().split(/\s+/);
  return words
    .map((word, index) => {
      if (!word) return word;
      // Preserve intentional markdown formatting markers or acronyms
      const clean = word.replace(/^[*_=`]+|[*_=`]+$/g, '');
      if (clean.length > 1 && clean === clean.toUpperCase() && /[A-Z]/.test(clean)) {
        return word;
      }
      if (index > 0 && index < words.length - 1 && minor.has(clean.toLowerCase())) {
        return word.toLowerCase();
      }
      return word.replace(/^([*_=`]*)([a-zA-Z])/, (_, prefix, first) => `${prefix}${first.toUpperCase()}`);
    })
    .join(' ');
}

function capitalizeSentenceStart(text: string): string {
  if (!text) return text;
  return text.replace(/^([*_=`(\s]*)([a-z])/, (_, prefix, ch) => `${prefix}${ch.toUpperCase()}`);
}

export function applySpokenPunctuation(raw: string): string {
  let text = raw;

  // Multi-word punctuation phrases first
  const replacements: Array<[RegExp, string]> = [
    [/\b(?:full stop|period)\b/gi, '.'],
    [/\bcomma\b/gi, ','],
    [/\bquestion mark\b/gi, '?'],
    [/\bexclamation (?:mark|point)\b/gi, '!'],
    [/\bsemicolon\b/gi, ';'],
    [/\bcolon\b/gi, ':'],
    [/\bopen (?:parenthesis|bracket)\b/gi, '('],
    [/\bclose (?:parenthesis|bracket)\b/gi, ')'],
    [/\b(?:em dash|long dash)\b/gi, ' — '],
  ];

  for (const [pattern, symbol] of replacements) {
    text = text.replace(pattern, symbol);
  }

  // Normalize spacing around punctuation
  text = text
    .replace(/\s+([.,?!;:])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/([.,?!;:])(?=[^\s)\]*_=`"'])/g, '$1 ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Capitalize after sentence-ending punctuation
  text = text.replace(/([.?!]\s+)([*_=`(]*)([a-z])/g, (_, sep, pre, ch) => `${sep}${pre}${ch.toUpperCase()}`);

  return text;
}

export function applyBoundedInlineFormatting(raw: string): string {
  let text = raw;

  // Explicit start ... end wrappers
  text = text.replace(
    /\b(?:start bold|bold on)\s+(.+?)\s+(?:end bold|bold off)\b/gi,
    (_, inner: string) => `**${inner.trim()}**`
  );
  text = text.replace(
    /\b(?:start italic|italic on|start italics)\s+(.+?)\s+(?:end italic|italic off|end italics)\b/gi,
    (_, inner: string) => `*${inner.trim()}*`
  );
  text = text.replace(
    /\b(?:start highlight|highlight on)\s+(.+?)\s+(?:end highlight|highlight off)\b/gi,
    (_, inner: string) => `==${inner.trim()}==`
  );
  text = text.replace(
    /\b(?:start underline|underline on)\s+(.+?)\s+(?:end underline|underline off)\b/gi,
    (_, inner: string) => `__${inner.trim()}__`
  );
  text = text.replace(
    /\b(?:start code|inline code)\s+(.+?)\s+(?:end code|code off)\b/gi,
    (_, inner: string) => `\`${inner.trim()}\``
  );

  // Mid-sentence single-word inline modifiers: e.g. "uses bold neuroplasticity to adapt"
  // Only triggers when not preceded by articles like "a bold" or "in bold"
  text = text.replace(
    /(^|[\s(])(?!(?:a|an|the|in|is|very|too|more|so)\s)(?:bold the word|bold word|bold)\s+([A-Za-z0-9'-]+)/gi,
    (match, lead: string, word: string, offset: number, full: string) => {
      const before = full.slice(0, offset).trim().toLowerCase();
      const prevWord = before.split(/\s+/).pop() || '';
      if (['a', 'an', 'the', 'in', 'is', 'very', 'too', 'more', 'so', 'not', 'be'].includes(prevWord)) {
        return match;
      }
      if (['on', 'off', 'the', 'last', 'this', 'that'].includes(word.toLowerCase())) {
        return match;
      }
      return `${lead}**${word}**`;
    }
  );

  text = text.replace(
    /(^|[\s(])(?:italicize the word|italicize|italic word)\s+([A-Za-z0-9'-]+)/gi,
    (_, lead: string, word: string) => `${lead}*${word}*`
  );

  text = text.replace(
    /(^|[\s(])(?:highlight the word|highlight word)\s+([A-Za-z0-9'-]+)/gi,
    (_, lead: string, word: string) => `${lead}==${word}==`
  );

  text = text.replace(
    /(^|[\s(])(?:underline the word|underline word)\s+([A-Za-z0-9'-]+)/gi,
    (_, lead: string, word: string) => `${lead}__${word}__`
  );

  return text;
}

interface ParsedSegment {
  type: BlockType | null; // null means append to current active block
  label: string;
  text: string;
}

/**
 * Splits a continuous spoken utterance into block commands and their content segments.
 * Example:
 *  "heading Mitosis paragraph Cells divide cleanly bullet point Prophase starts condensation"
 *  -> [
 *       { type: 'heading1', label: 'Heading 1', text: 'Mitosis' },
 *       { type: 'paragraph', label: 'Paragraph', text: 'Cells divide cleanly' },
 *       { type: 'bullet', label: 'Bullet Point', text: 'Prophase starts condensation' },
 *     ]
 */
export function splitIntoBlockSegments(rawUtterance: string): ParsedSegment[] {
  const input = rawUtterance.trim();
  if (!input) return [];

  // Flatten all block phrases sorted longest-first for greedy matching
  const allPhrases: Array<{ phrase: string; type: BlockType; label: string; wordCount: number }> = [];
  for (const spec of BLOCK_COMMANDS) {
    for (const phrase of spec.phrases) {
      allPhrases.push({
        phrase,
        type: spec.type,
        label: spec.label,
        wordCount: phrase.split(/\s+/).length,
      });
    }
  }
  allPhrases.sort((a, b) => b.phrase.length - a.phrase.length);

  const regexPattern = allPhrases.map((p) => escapeRegExp(p.phrase)).join('|');
  const matcher = new RegExp(`\\b(${regexPattern})\\b`, 'gi');

  interface MatchPos {
    index: number;
    end: number;
    type: BlockType;
    label: string;
    wordCount: number;
  }

  const matches: MatchPos[] = [];
  let m: RegExpExecArray | null;

  while ((m = matcher.exec(input)) !== null) {
    const matchedText = m[1].toLowerCase();
    const spec = allPhrases.find((p) => p.phrase === matchedText);
    if (!spec) continue;

    const beforeText = input.slice(0, m.index).trim();
    const prevWord = beforeText ? (beforeText.split(/\s+/).pop() || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() : '';

    // Guard against false-positive commands inside natural English prose:
    // e.g. "the heading of this chapter" or "a bullet moves fast"
    const isAtStart = beforeText.length === 0;
    const afterPunctuation = /[.?!:;]\s*$/.test(input.slice(0, m.index));

    if (!isAtStart && !afterPunctuation) {
      if (spec.wordCount === 1 && PROSE_PRECEDERS.has(prevWord)) {
        continue;
      }
      if (spec.wordCount >= 2 && (prevWord === 'a' || prevWord === 'the' || prevWord === 'this' || prevWord === 'that')) {
        continue;
      }
    }

    matches.push({
      index: m.index,
      end: m.index + m[0].length,
      type: spec.type,
      label: spec.label,
      wordCount: spec.wordCount,
    });
  }

  if (matches.length === 0) {
    return [{ type: null, label: 'Dictation', text: input }];
  }

  const segments: ParsedSegment[] = [];

  // Leading text before the first command appends to current block
  const leading = input.slice(0, matches[0].index).trim();
  if (leading) {
    segments.push({ type: null, label: 'Dictation', text: leading });
  }

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].index : input.length;
    const content = input.slice(cur.end, nextStart).replace(/^[:,\-–—\s]+/, '').trim();
    segments.push({
      type: cur.type,
      label: cur.label,
      text: content,
    });
  }

  return segments;
}

function wrapLastOccurrence(content: string, target: string, open: string, close: string): string | null {
  const cleanTarget = target.trim();
  if (!cleanTarget) return null;

  // Avoid double-wrapping already formatted exact phrase
  const alreadyWrapped = new RegExp(
    `${escapeRegExp(open)}${escapeRegExp(cleanTarget)}${escapeRegExp(close)}`,
    'i'
  );
  if (alreadyWrapped.test(content)) {
    return content;
  }

  const regex = new RegExp(`\\b(${escapeRegExp(cleanTarget)})\\b`, 'gi');
  let lastMatch: RegExpExecArray | null = null;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(content)) !== null) {
    lastMatch = m;
  }

  if (!lastMatch) return null;

  return (
    content.slice(0, lastMatch.index) +
    `${open}${lastMatch[1]}${close}` +
    content.slice(lastMatch.index + lastMatch[0].length)
  );
}

function wrapLastWord(content: string, open: string, close: string): string | null {
  const trimmed = content.trimEnd();
  if (!trimmed) return null;
  const match = trimmed.match(/^(.*?)([A-Za-z0-9'-]+)([.,?!;:]*)$/);
  if (!match) return null;
  const [, prefix, word, punct] = match;
  // Don't double-wrap if already wrapped
  if (prefix.endsWith(open)) return content;
  return `${prefix}${open}${word}${close}${punct}`;
}

function removeLastSentence(content: string): string {
  const trimmed = content.trim();
  if (!trimmed) return '';
  // Find the last sentence break before the end
  const withoutTrailingPunct = trimmed.replace(/[.?!]+$/, '').trim();
  const lastBreak = Math.max(
    withoutTrailingPunct.lastIndexOf('. '),
    withoutTrailingPunct.lastIndexOf('? '),
    withoutTrailingPunct.lastIndexOf('! '),
    withoutTrailingPunct.lastIndexOf('\n')
  );
  if (lastBreak === -1) {
    return '';
  }
  return withoutTrailingPunct.slice(0, lastBreak + 1).trim();
}

function mergeBlockContent(
  existing: string,
  addition: string,
  blockType: BlockType,
  prefs: DictationPreferences
): string {
  if (!addition) return existing;

  let processed = applyBoundedInlineFormatting(addition);
  processed = applySpokenPunctuation(processed);

  if (!existing.trim()) {
    if (blockType === 'heading1' || blockType === 'heading2' || blockType === 'heading3') {
      return prefs.autoCapitalize ? titleCaseHeading(processed) : processed;
    }
    return prefs.autoCapitalize ? capitalizeSentenceStart(processed) : processed;
  }

  // If addition starts with punctuation, attach without space
  if (/^[.,?!;:\)]/.test(processed)) {
    return `${existing.trimEnd()}${processed}`;
  }

  const endsWithSentence = /[.?!]\s*$/.test(existing.trimEnd());
  const nextChunk = endsWithSentence && prefs.autoCapitalize
    ? capitalizeSentenceStart(processed)
    : processed;

  return `${existing.trimEnd()} ${nextChunk}`;
}

interface InlineCommandMatch {
  style: 'bold' | 'italic' | 'highlight' | 'underline' | 'code';
  label: string;
  open: string;
  close: string;
  target: string;
  lastWordOnly: boolean;
}

function matchStandaloneInlineCommand(utterance: string): InlineCommandMatch | null {
  const trimmed = utterance.trim().replace(/[.?!]+$/, '').trim();

  const specs: Array<{
    style: InlineCommandMatch['style'];
    label: string;
    open: string;
    close: string;
    verbs: string;
  }> = [
    { style: 'bold', label: 'Bold', open: '**', close: '**', verbs: 'bold' },
    { style: 'italic', label: 'Italic', open: '*', close: '*', verbs: 'italicize|italic' },
    { style: 'highlight', label: 'Highlight', open: '==', close: '==', verbs: 'highlight|mark' },
    { style: 'underline', label: 'Underline', open: '__', close: '__', verbs: 'underline' },
    { style: 'code', label: 'Inline Code', open: '`', close: '`', verbs: 'inline code|code format' },
  ];

  for (const spec of specs) {
    // e.g. "bold last word" / "bold the last word"
    const lastWordRe = new RegExp(`^(?:${spec.verbs})\\s+(?:the\\s+)?last\\s+word$`, 'i');
    if (lastWordRe.test(trimmed)) {
      return {
        style: spec.style,
        label: `${spec.label} last word`,
        open: spec.open,
        close: spec.close,
        target: '',
        lastWordOnly: true,
      };
    }

    // e.g. "make photosynthesis bold"
    if (spec.style === 'bold' || spec.style === 'italic' || spec.style === 'underline') {
      const makeRe = new RegExp(`^make\\s+(?:the\\s+words?\\s+)?(.+?)\\s+(?:${spec.verbs}ed|${spec.verbs})$`, 'i');
      const m = trimmed.match(makeRe);
      if (m && m[1].trim()) {
        return {
          style: spec.style,
          label: `${spec.label} "${m[1].trim()}"`,
          open: spec.open,
          close: spec.close,
          target: m[1].trim(),
          lastWordOnly: false,
        };
      }
    }

    // e.g. "bold the word mitochondria" / "bold neural connections"
    const directRe = new RegExp(`^(?:${spec.verbs})(?:\\s+the\\s+words?)?\\s+(.+)$`, 'i');
    const dm = trimmed.match(directRe);
    if (dm && dm[1].trim()) {
      const phrase = dm[1].trim();
      // Ignore if it was "bold on ... bold off" (handled by bounded formatter)
      if (/^(?:on|off)\b/i.test(phrase)) continue;
      return {
        style: spec.style,
        label: `${spec.label} "${phrase}"`,
        open: spec.open,
        close: spec.close,
        target: phrase,
        lastWordOnly: false,
      };
    }
  }

  return null;
}

/**
 * Pure, deterministic voice utterance processor.
 * Takes current document blocks, active block ID, and spoken utterance; returns updated blocks + command metadata.
 */
export function processVoiceUtterance(
  currentBlocks: NoteBlock[],
  activeBlockId: string | null,
  rawUtterance: string,
  preferences: Partial<DictationPreferences> = {}
): ParserResult {
  const prefs: DictationPreferences = { ...DEFAULT_PREFS, ...preferences };
  const utterance = rawUtterance.trim();

  if (!utterance) {
    return {
      blocks: currentBlocks,
      activeBlockId,
      lastCommandLabel: '',
      didMutate: false,
    };
  }

  const normalized = utterance.toLowerCase().replace(/[.?!,]+$/g, '').trim();

  // 1. Global voice control commands
  if (/^(?:stop listening|pause dictation|stop dictation|pause listening)$/.test(normalized)) {
    return {
      blocks: currentBlocks,
      activeBlockId,
      lastCommandLabel: 'Paused dictation',
      shouldStopListening: true,
      didMutate: false,
    };
  }

  if (/^(?:undo|undo that|undo last)$/.test(normalized)) {
    return {
      blocks: currentBlocks,
      activeBlockId,
      lastCommandLabel: 'Undo',
      shouldUndo: true,
      didMutate: false,
    };
  }

  if (/^(?:redo|redo that)$/.test(normalized)) {
    return {
      blocks: currentBlocks,
      activeBlockId,
      lastCommandLabel: 'Redo',
      shouldRedo: true,
      didMutate: false,
    };
  }

  const nextBlocks = currentBlocks.map((b) => ({ ...b }));

  const findTargetIndex = (): number => {
    if (nextBlocks.length === 0) return -1;
    if (activeBlockId) {
      const idx = nextBlocks.findIndex((b) => b.id === activeBlockId);
      if (idx !== -1) return idx;
    }
    return nextBlocks.length - 1;
  };

  // 2. Delete / Scratch commands
  if (/^(?:delete block|delete last block|remove block|remove last block)$/.test(normalized)) {
    const idx = findTargetIndex();
    if (idx === -1) {
      return { blocks: currentBlocks, activeBlockId: null, lastCommandLabel: 'Nothing to delete', didMutate: false };
    }
    nextBlocks.splice(idx, 1);
    const nextActive = nextBlocks[Math.max(0, idx - 1)]?.id ?? null;
    return {
      blocks: nextBlocks,
      activeBlockId: nextActive,
      lastCommandLabel: 'Deleted block',
      didMutate: true,
    };
  }

  if (/^(?:scratch that|delete last sentence|remove last sentence)$/.test(normalized)) {
    const idx = findTargetIndex();
    if (idx === -1) {
      return { blocks: currentBlocks, activeBlockId: null, lastCommandLabel: 'Nothing to remove', didMutate: false };
    }
    const updated = removeLastSentence(nextBlocks[idx].content);
    if (!updated && nextBlocks[idx].content.trim()) {
      nextBlocks[idx].content = '';
    } else {
      nextBlocks[idx].content = updated;
    }
    return {
      blocks: nextBlocks,
      activeBlockId: nextBlocks[idx].id,
      lastCommandLabel: 'Scratched last sentence',
      didMutate: true,
    };
  }

  // 3. New line / next line / next item command (standalone OR followed by text)
  const nextLineMatch = utterance.match(/^(?:new line|next line|next item)(?:[:,\s]+(.*))?$/i);
  if (nextLineMatch) {
    const trailing = (nextLineMatch[1] || '').trim();
    const idx = findTargetIndex();
    const curType = idx >= 0 ? nextBlocks[idx].type : 'paragraph';
    const nextType: BlockType =
      curType === 'bullet' || curType === 'numbered' ? curType : 'paragraph';
    const created: NoteBlock = {
      id: createBlockId(),
      type: nextType,
      content: trailing ? mergeBlockContent('', trailing, nextType, prefs) : '',
      createdAt: Date.now(),
    };
    const insertAt = idx >= 0 ? idx + 1 : nextBlocks.length;
    nextBlocks.splice(insertAt, 0, created);
    return {
      blocks: nextBlocks,
      activeBlockId: created.id,
      lastCommandLabel:
        nextType === 'bullet'
          ? 'Next bullet'
          : nextType === 'numbered'
            ? 'Next numbered item'
            : 'New paragraph',
      didMutate: true,
    };
  }

  // 4. Standalone inline formatting command (retrospective OR append formatted term)
  const inlineCmd = matchStandaloneInlineCommand(utterance);
  if (inlineCmd) {
    let idx = findTargetIndex();
    if (idx === -1 || nextBlocks[idx].type === 'divider') {
      const created: NoteBlock = {
        id: createBlockId(),
        type: 'paragraph',
        content: '',
        createdAt: Date.now(),
      };
      nextBlocks.push(created);
      idx = nextBlocks.length - 1;
    }

    const block = nextBlocks[idx];
    if (inlineCmd.lastWordOnly) {
      const wrapped = wrapLastWord(block.content, inlineCmd.open, inlineCmd.close);
      if (wrapped !== null) {
        block.content = wrapped;
        return {
          blocks: nextBlocks,
          activeBlockId: block.id,
          lastCommandLabel: inlineCmd.label,
          didMutate: true,
        };
      }
      return {
        blocks: currentBlocks,
        activeBlockId: block.id,
        lastCommandLabel: 'No word to format',
        didMutate: false,
      };
    }

    // Try retrospective wrap inside the active block first
    const retro = wrapLastOccurrence(block.content, inlineCmd.target, inlineCmd.open, inlineCmd.close);
    if (retro !== null) {
      block.content = retro;
      return {
        blocks: nextBlocks,
        activeBlockId: block.id,
        lastCommandLabel: inlineCmd.label,
        didMutate: true,
      };
    }

    // Otherwise append the formatted phrase to the active block
    const formattedChunk = `${inlineCmd.open}${inlineCmd.target}${inlineCmd.close}`;
    block.content = block.content.trim()
      ? `${block.content.trimEnd()} ${formattedChunk}`
      : formattedChunk;

    return {
      blocks: nextBlocks,
      activeBlockId: block.id,
      lastCommandLabel: inlineCmd.label,
      didMutate: true,
    };
  }

  // 5. Block-level commands & continuous multi-command streams
  const segments = splitIntoBlockSegments(utterance);
  let curActiveId = activeBlockId;
  const appliedLabels: string[] = [];

  for (const segment of segments) {
    if (segment.type === null) {
      // Append to current active block (or create a paragraph if none exists / active is a divider)
      let idx = curActiveId ? nextBlocks.findIndex((b) => b.id === curActiveId) : nextBlocks.length - 1;
      if (idx === -1 || nextBlocks[idx].type === 'divider') {
        const created: NoteBlock = {
          id: createBlockId(),
          type: 'paragraph',
          content: '',
          createdAt: Date.now(),
        };
        nextBlocks.push(created);
        idx = nextBlocks.length - 1;
      }

      const block = nextBlocks[idx];
      block.content = mergeBlockContent(block.content, segment.text, block.type, prefs);
      curActiveId = block.id;
      appliedLabels.push('Dictated text');
    } else if (segment.type === 'divider') {
      const idx = curActiveId ? nextBlocks.findIndex((b) => b.id === curActiveId) : nextBlocks.length - 1;
      const dividerBlock: NoteBlock = {
        id: createBlockId(),
        type: 'divider',
        content: '',
        createdAt: Date.now(),
      };
      const insertAt = idx >= 0 ? idx + 1 : nextBlocks.length;
      nextBlocks.splice(insertAt, 0, dividerBlock);
      curActiveId = dividerBlock.id;
      appliedLabels.push('Divider');

      // If text followed "divider", start a fresh paragraph for it
      if (segment.text) {
        const para: NoteBlock = {
          id: createBlockId(),
          type: 'paragraph',
          content: mergeBlockContent('', segment.text, 'paragraph', prefs),
          createdAt: Date.now(),
        };
        nextBlocks.splice(insertAt + 1, 0, para);
        curActiveId = para.id;
      }
    } else {
      const idx = curActiveId ? nextBlocks.findIndex((b) => b.id === curActiveId) : nextBlocks.length - 1;
      const currentBlock = idx >= 0 ? nextBlocks[idx] : null;

      // If the active block is completely empty, convert its type instead of leaving a stray empty block
      if (currentBlock && currentBlock.type !== 'divider' && !currentBlock.content.trim()) {
        currentBlock.type = segment.type;
        currentBlock.content = mergeBlockContent('', segment.text, segment.type, prefs);
        curActiveId = currentBlock.id;
      } else {
        const created: NoteBlock = {
          id: createBlockId(),
          type: segment.type,
          content: mergeBlockContent('', segment.text, segment.type, prefs),
          createdAt: Date.now(),
        };
        const insertAt = idx >= 0 ? idx + 1 : nextBlocks.length;
        nextBlocks.splice(insertAt, 0, created);
        curActiveId = created.id;
      }
      appliedLabels.push(segment.label);
    }
  }

  const summary = Array.from(new Set(appliedLabels)).join(' → ');

  return {
    blocks: nextBlocks,
    activeBlockId: curActiveId,
    lastCommandLabel: summary || 'Dictated text',
    didMutate: true,
  };
}
