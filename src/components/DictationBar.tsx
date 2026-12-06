import { useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Play,
  Square,
  Volume2,
  VolumeX,
  Undo2,
  Redo2,
  AlertCircle,
} from 'lucide-react';
import type { DictationPreferences } from '../types/note';
import { SUPPORTED_LANGUAGES } from '../data/sampleNotes';

interface DictationBarProps {
  isListening: boolean;
  isSupported: boolean;
  interimTranscript: string;
  lastCommandLabel: string;
  errorMessage: string | null;
  preferences: DictationPreferences;
  canUndo: boolean;
  canRedo: boolean;
  isDemoPlaying: boolean;
  onToggleListening: () => void;
  onSubmitVoiceText: (utterance: string) => void;
  onUpdatePreferences: (patch: Partial<DictationPreferences>) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleDemo: () => void;
  onClearError: () => void;
}

export function DictationBar({
  isListening,
  isSupported,
  interimTranscript,
  lastCommandLabel,
  errorMessage,
  preferences,
  canUndo,
  canRedo,
  isDemoPlaying,
  onToggleListening,
  onSubmitVoiceText,
  onUpdatePreferences,
  onUndo,
  onRedo,
  onToggleDemo,
  onClearError,
}: DictationBarProps) {
  const [simulatedSpeech, setSimulatedSpeech] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = simulatedSpeech.trim();
    if (!trimmed) return;
    onSubmitVoiceText(trimmed);
    setSimulatedSpeech('');
  };

  return (
    <section
      aria-label="Voice dictation console"
      className="no-print bg-white border border-stone-200/90 rounded-xl p-4 mb-5"
    >
      {/* Top Row: Voice Status + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggleListening}
            aria-label={isListening ? 'Stop microphone listening' : 'Start microphone listening'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-stone-100 text-zinc-800 hover:bg-stone-200'
            }`}
          >
            {isListening ? (
              <MicOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Mic className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <span className="truncate">
                {isListening ? 'Listening for commands' : 'Voice Dictation Ready'}
              </span>
              {lastCommandLabel && (
                <>
                  <span aria-hidden="true" className="text-zinc-300 shrink-0">·</span>
                  <span className="text-xs font-medium text-blue-700 truncate">
                    {lastCommandLabel}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5 truncate">
              {isListening
                ? interimTranscript
                  ? `Hearing: “${interimTranscript}”`
                  : 'Say “Heading…”, “Paragraph…”, “Bullet point…”, or “Bold [word]”'
                : isSupported
                  ? 'Press Alt+M and speak while reading your other window.'
                  : 'Use the spoken command input below to capture notes.'}
            </p>
          </div>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap shrink-0">
          <button
            type="button"
            onClick={onToggleDemo}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700 ${
              isDemoPlaying
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                : 'border-stone-200 bg-stone-50 text-zinc-700 hover:bg-stone-100'
            }`}
          >
            {isDemoPlaying ? (
              <>
                <Square className="w-3 h-3" aria-hidden="true" />
                <span>Stop Demo</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Run Live Demo</span>
              </>
            )}
          </button>

          <label htmlFor="dictation-language" className="sr-only">
            Dictation language
          </label>
          <select
            id="dictation-language"
            value={preferences.language}
            onChange={(e) => onUpdatePreferences({ language: e.target.value })}
            className="px-2 py-1.5 text-xs font-medium text-zinc-700 bg-stone-50 border border-stone-200 rounded-md focus:outline-none focus:border-blue-600"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onUpdatePreferences({ soundCues: !preferences.soundCues })}
            aria-label={preferences.soundCues ? 'Mute audio command chimes' : 'Enable audio command chimes'}
            aria-pressed={preferences.soundCues}
            title={preferences.soundCues ? 'Command chime on' : 'Command chime muted'}
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-stone-100 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {preferences.soundCues ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo last change"
            title="Undo (Ctrl+Z)"
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <Undo2 className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo change"
            title="Redo (Ctrl+Y)"
            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <Redo2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Microphone Error Banner (when relevant) */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onClearError}
            className="text-xs font-medium text-amber-800 hover:text-amber-950 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Bottom Row: Silent Voice-Command Input / Tester */}
      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
        <label htmlFor="voice-command-input" className="sr-only">
          Speak or type a voice command
        </label>
        <input
          id="voice-command-input"
          type="text"
          value={simulatedSpeech}
          onChange={(e) => setSimulatedSpeech(e.target.value)}
          placeholder='Type a spoken phrase to test hands-free commands (e.g. "Heading Mitosis paragraph Cells divide cleanly")'
          className="flex-1 min-w-0 px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Speak Input</span>
        </button>
      </form>
    </section>
  );
}
