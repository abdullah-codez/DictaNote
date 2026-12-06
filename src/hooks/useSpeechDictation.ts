import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export interface UseSpeechDictationOptions {
  language: string;
  continuous: boolean;
  onFinalTranscript: (transcript: string) => void;
  onStateChange?: (listening: boolean) => void;
}

export interface UseSpeechDictationReturn {
  isSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  errorMessage: string | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  clearError: () => void;
}

export function useSpeechDictation({
  language,
  continuous,
  onFinalTranscript,
  onStateChange,
}: UseSpeechDictationOptions): UseSpeechDictationReturn {
  const [isSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionConstructor()));
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const shouldKeepListeningRef = useRef(false);
  const onFinalRef = useRef(onFinalTranscript);
  const onStateRef = useRef(onStateChange);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    onStateRef.current = onStateChange;
  }, [onStateChange]);

  const stopListening = useCallback(() => {
    shouldKeepListeningRef.current = false;
    setInterimTranscript('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped instance errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    onStateRef.current?.(false);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setErrorMessage(
        'Live microphone dictation requires Chrome, Edge, or Safari. You can still type voice commands below to test or capture notes.'
      );
      return;
    }

    setErrorMessage(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }

    const recognition = new Ctor();
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.lang = language;

    shouldKeepListeningRef.current = true;

    recognition.onstart = () => {
      setIsListening(true);
      onStateRef.current?.(true);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          const cleaned = text.trim();
          if (cleaned) {
            onFinalRef.current(cleaned);
          }
        } else {
          interim += text;
        }
      }
      setInterimTranscript(interim.trim());
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === 'no-speech' && shouldKeepListeningRef.current) {
        return;
      }
      if (event.error === 'aborted') {
        return;
      }

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setErrorMessage(
          'Microphone permission was denied. Allow microphone access in your browser bar, or use the command input bar below.'
        );
        shouldKeepListeningRef.current = false;
        setIsListening(false);
        onStateRef.current?.(false);
      } else if (event.error === 'audio-capture') {
        setErrorMessage('No microphone was detected. Connect a mic or use the command input bar below.');
        shouldKeepListeningRef.current = false;
        setIsListening(false);
        onStateRef.current?.(false);
      } else if (event.error === 'network') {
        setErrorMessage('Speech service network hiccup. Check your connection or try starting again.');
      }
    };

    recognition.onend = () => {
      setInterimTranscript('');
      if (shouldKeepListeningRef.current && continuous) {
        try {
          recognition.start();
          return;
        } catch {
          // Fall through to clean stop if browser blocks auto-restart
        }
      }
      shouldKeepListeningRef.current = false;
      setIsListening(false);
      onStateRef.current?.(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setErrorMessage('Could not start microphone dictation. Try clicking Start Dictation again.');
      shouldKeepListeningRef.current = false;
      setIsListening(false);
    }
  }, [continuous, language]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    toggleListening,
    clearError: () => setErrorMessage(null),
  };
}
