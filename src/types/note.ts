export type BlockType =
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'paragraph'
  | 'bullet'
  | 'numbered'
  | 'callout'
  | 'code'
  | 'divider';

export interface NoteBlock {
  id: string;
  type: BlockType;
  /**
   * Inline markdown-style markup:
   *  **bold**
   *  *italic*
   *  ==highlight==
   *  __underline__
   *  `code`
   */
  content: string;
  createdAt: number;
}

export interface StudyDocument {
  id: string;
  title: string;
  sourceLabel: string;
  blocks: NoteBlock[];
  createdAt: number;
  updatedAt: number;
}

export type ActiveView = 'workspace' | 'revision' | 'manual';

export interface VoiceActionLog {
  id: string;
  spokenText: string;
  commandSummary: string;
  timestamp: number;
}

export interface DictationPreferences {
  language: string;
  soundCues: boolean;
  autoCapitalize: boolean;
  autoPunctuate: boolean;
  continuousMode: boolean;
}

export interface ParserResult {
  blocks: NoteBlock[];
  activeBlockId: string | null;
  lastCommandLabel: string;
  shouldUndo?: boolean;
  shouldRedo?: boolean;
  shouldStopListening?: boolean;
  didMutate: boolean;
}
