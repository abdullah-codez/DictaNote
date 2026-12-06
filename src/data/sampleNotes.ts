import type { StudyDocument } from '../types/note';

export interface VoiceCommandDoc {
  category: 'Structure' | 'Inline Formatting' | 'Punctuation' | 'Editing & Control';
  spokenCommand: string;
  aliases: string;
  effect: string;
  exampleUtterance: string;
}

export const VOICE_COMMAND_CATALOG: VoiceCommandDoc[] = [
  // Structure
  {
    category: 'Structure',
    spokenCommand: 'Heading [title]',
    aliases: 'Main heading · Heading one · New heading',
    effect: 'Starts a top-level H1 heading with automatic title capitalization.',
    exampleUtterance: 'Heading Cellular Respiration Overview',
  },
  {
    category: 'Structure',
    spokenCommand: 'Subheading [title]',
    aliases: 'Heading two · Sub heading',
    effect: 'Starts a secondary H2 heading to organize sub-concepts.',
    exampleUtterance: 'Subheading Oxidative Phosphorylation',
  },
  {
    category: 'Structure',
    spokenCommand: 'Section heading [title]',
    aliases: 'Heading three · Small heading',
    effect: 'Starts a compact H3 heading for fine-grained details.',
    exampleUtterance: 'Section heading Role of Proton Gradients',
  },
  {
    category: 'Structure',
    spokenCommand: 'Paragraph [explanation]',
    aliases: 'New paragraph',
    effect: 'Begins a clean prose paragraph and auto-capitalizes sentences.',
    exampleUtterance: 'Paragraph The inner mitochondrial membrane maintains an electrochemical gradient that drives ATP synthesis.',
  },
  {
    category: 'Structure',
    spokenCommand: 'Bullet point [item]',
    aliases: 'Bullet · New bullet · New bullet point',
    effect: 'Adds a bulleted list item for rapid key-fact capture.',
    exampleUtterance: 'Bullet point NADH donates high-energy electrons to Complex I.',
  },
  {
    category: 'Structure',
    spokenCommand: 'Numbered point [step]',
    aliases: 'Numbered item · Numbered list · Next step',
    effect: 'Adds a sequential numbered step (1, 2, 3...) for processes.',
    exampleUtterance: 'Numbered point Glucose is phosphorylated into glucose-6-phosphate.',
  },
  {
    category: 'Structure',
    spokenCommand: 'Key takeaway [summary]',
    aliases: 'Takeaway · Important note · Callout · Quote',
    effect: 'Creates a shaded revision callout card pinned to Revision Mode.',
    exampleUtterance: 'Key takeaway Without oxygen as the final electron acceptor, the electron transport chain halts.',
  },
  {
    category: 'Structure',
    spokenCommand: 'Formula [expression]',
    aliases: 'Code block',
    effect: 'Creates a monospace block for equations, definitions, or syntax.',
    exampleUtterance: 'Formula C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ATP',
  },
  {
    category: 'Structure',
    spokenCommand: 'Divider',
    aliases: 'Horizontal line · Section break',
    effect: 'Inserts a clean hairline separator between major topics.',
    exampleUtterance: 'Divider',
  },

  // Inline Formatting
  {
    category: 'Inline Formatting',
    spokenCommand: 'Bold [word or phrase]',
    aliases: 'Bold the word [word] · Make [phrase] bold',
    effect: 'Retrospectively bolds a phrase you just spoke, or appends it bolded.',
    exampleUtterance: 'Bold proton gradient',
  },
  {
    category: 'Inline Formatting',
    spokenCommand: 'Bold last word',
    aliases: 'Bold the last word',
    effect: 'Instantly bolds the final word of the current block.',
    exampleUtterance: 'Bold last word',
  },
  {
    category: 'Inline Formatting',
    spokenCommand: 'Start bold ... end bold',
    aliases: 'Bold on ... bold off',
    effect: 'Formats a multi-word span inside a sentence without pausing.',
    exampleUtterance: 'Paragraph Remember that start bold chemiosmosis end bold powers ATP synthase.',
  },
  {
    category: 'Inline Formatting',
    spokenCommand: 'Highlight [word or phrase]',
    aliases: 'Mark [phrase] · Start highlight ... end highlight',
    effect: 'Highlights a key term in warm amber and indexes it for Recall Blur study.',
    exampleUtterance: 'Highlight ATP synthase',
  },
  {
    category: 'Inline Formatting',
    spokenCommand: 'Italic [word or phrase]',
    aliases: 'Italicize [word] · Start italic ... end italic',
    effect: 'Italicizes terminology, Latin names, or emphasis phrases.',
    exampleUtterance: 'Italic in vivo',
  },
  {
    category: 'Inline Formatting',
    spokenCommand: 'Underline [word or phrase]',
    aliases: 'Start underline ... end underline',
    effect: 'Underlines critical caveats or exam definitions.',
    exampleUtterance: 'Underline irreversible step',
  },

  // Punctuation
  {
    category: 'Punctuation',
    spokenCommand: 'Period / Comma / Colon',
    aliases: 'Full stop · Question mark · Exclamation mark · Semicolon',
    effect: 'Inserts crisp punctuation with automatic spacing and next-sentence capitalization.',
    exampleUtterance: 'Paragraph Why does this matter question mark Because energy yield jumps sharply period',
  },
  {
    category: 'Punctuation',
    spokenCommand: 'Open parenthesis / Close parenthesis',
    aliases: 'Open bracket · Close bracket · Em dash',
    effect: 'Adds parenthetical notes or editorial em dashes smoothly.',
    exampleUtterance: 'Paragraph ATP open parenthesis adenosine triphosphate close parenthesis stores usable energy period',
  },

  // Editing & Control
  {
    category: 'Editing & Control',
    spokenCommand: 'Next line',
    aliases: 'New line · Next item',
    effect: 'Creates the next bullet or numbered item (or starts a new paragraph).',
    exampleUtterance: 'Next line Oxygen combines with protons to form water.',
  },
  {
    category: 'Editing & Control',
    spokenCommand: 'Scratch that',
    aliases: 'Delete last sentence · Remove last sentence',
    effect: 'Erases the last sentence in the active block so you can rephrase cleanly.',
    exampleUtterance: 'Scratch that',
  },
  {
    category: 'Editing & Control',
    spokenCommand: 'Delete block',
    aliases: 'Delete last block · Remove block',
    effect: 'Removes the currently active block (fully undoable).',
    exampleUtterance: 'Delete block',
  },
  {
    category: 'Editing & Control',
    spokenCommand: 'Undo / Redo',
    aliases: 'Undo that · Redo that',
    effect: 'Steps backward or forward through your note history hands-free.',
    exampleUtterance: 'Undo',
  },
  {
    category: 'Editing & Control',
    spokenCommand: 'Stop listening',
    aliases: 'Pause dictation · Stop dictation',
    effect: 'Turns off the microphone hands-free so you can return to reading.',
    exampleUtterance: 'Stop listening',
  },
];

export const LIVE_DEMO_SCRIPT: string[] = [
  'Heading Working Memory and Dual-Window Study',
  'Paragraph When studying a dense document comma explaining a hard concept aloud forces your brain to build ==active mental models== rather than passively rereading period',
  'Subheading Why Voice Capture Prevents Forgetting',
  'Bullet point Switching to type manually interrupts start bold short-term memory consolidation end bold period',
  'Bullet point Speaking commands lets your eyes stay anchored on the source explanation period',
  'Key takeaway Explain the concept in your own words once comma and DictaNote formats it into revision-ready notes immediately period',
];

export function createInitialSampleDocuments(): StudyDocument[] {
  const now = Date.now();
  return [
    {
      id: 'doc_sample_attention',
      title: 'Understanding Transformer Attention',
      sourceLabel: 'Attention Is All You Need — Reading Notes',
      createdAt: now - 1000 * 60 * 42,
      updatedAt: now - 1000 * 60 * 4,
      blocks: [
        {
          id: 'blk_s1',
          type: 'heading1',
          content: 'Why Self-Attention Replaced Recurrence',
          createdAt: now - 1000 * 60 * 40,
        },
        {
          id: 'blk_s2',
          type: 'paragraph',
          content:
            'Recurrent networks process tokens one step at a time, which creates a **sequential bottleneck** and makes long-range dependencies fade. Self-attention lets every token directly inspect every other token in parallel.',
          createdAt: now - 1000 * 60 * 38,
        },
        {
          id: 'blk_s3',
          type: 'heading2',
          content: 'Queries, Keys, and Values Intuition',
          createdAt: now - 1000 * 60 * 35,
        },
        {
          id: 'blk_s4',
          type: 'bullet',
          content: '**Query (Q)** represents what information the current token is searching for.',
          createdAt: now - 1000 * 60 * 34,
        },
        {
          id: 'blk_s5',
          type: 'bullet',
          content: '**Key (K)** advertises what kind of information each token holds.',
          createdAt: now - 1000 * 60 * 33,
        },
        {
          id: 'blk_s6',
          type: 'bullet',
          content: '==Value (V)== carries the actual content blended together using the attention weights.',
          createdAt: now - 1000 * 60 * 32,
        },
        {
          id: 'blk_s7',
          type: 'code',
          content: 'Attention(Q, K, V) = softmax((Q · K^T) / sqrt(d_k)) · V',
          createdAt: now - 1000 * 60 * 28,
        },
        {
          id: 'blk_s8',
          type: 'callout',
          content:
            'Dividing by ==sqrt(d_k)== keeps dot products from growing too large in high dimensions, preventing softmax gradients from vanishing during training.',
          createdAt: now - 1000 * 60 * 20,
        },
        {
          id: 'blk_s9',
          type: 'heading2',
          content: 'Multi-Head Attention',
          createdAt: now - 1000 * 60 * 15,
        },
        {
          id: 'blk_s10',
          type: 'numbered',
          content: 'Project embeddings into multiple smaller subspaces in parallel.',
          createdAt: now - 1000 * 60 * 12,
        },
        {
          id: 'blk_s11',
          type: 'numbered',
          content: 'Each head specializes in a distinct relationship, such as *syntax*, pronoun coreference, or long-distance context.',
          createdAt: now - 1000 * 60 * 9,
        },
        {
          id: 'blk_s12',
          type: 'numbered',
          content: 'Concatenate all head outputs and apply a final linear projection.',
          createdAt: now - 1000 * 60 * 5,
        },
      ],
    },
  ];
}

export const SUPPORTED_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-AU', label: 'English (Australia)' },
  { code: 'en-CA', label: 'English (Canada)' },
];
