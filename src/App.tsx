import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveView,
  BlockType,
  DictationPreferences,
  NoteBlock,
  StudyDocument,
  VoiceActionLog,
} from './types/note';
import { createInitialSampleDocuments, LIVE_DEMO_SCRIPT } from './data/sampleNotes';
import { createBlockId, processVoiceUtterance } from './utils/voiceParser';
import { playCommandChime } from './utils/soundCue';
import { useSpeechDictation } from './hooks/useSpeechDictation';
import { TopBar } from './components/TopBar';
import { NotesSidebar } from './components/NotesSidebar';
import { DictationBar } from './components/DictationBar';
import { ManuscriptEditor } from './components/ManuscriptEditor';
import { CommandDrawer } from './components/CommandDrawer';
import { RevisionView } from './components/RevisionView';
import { UserManualView } from './components/UserManualView';
import { ExportModal } from './components/ExportModal';

const STORAGE_DOCS_KEY = 'dictanote_documents_v1';
const STORAGE_PREFS_KEY = 'dictanote_prefs_v1';

const DEFAULT_PREFS: DictationPreferences = {
  language: 'en-US',
  soundCues: true,
  autoCapitalize: true,
  autoPunctuate: true,
  continuousMode: true,
};

function loadInitialDocuments(): StudyDocument[] {
  if (typeof window === 'undefined') return createInitialSampleDocuments();
  try {
    const raw = window.localStorage.getItem(STORAGE_DOCS_KEY);
    if (!raw) return createInitialSampleDocuments();
    const parsed = JSON.parse(raw) as StudyDocument[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to initial sample documents if storage is corrupt
  }
  return createInitialSampleDocuments();
}

function loadInitialPrefs(): DictationPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<DictationPreferences>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function App() {
  const [documents, setDocuments] = useState<StudyDocument[]>(loadInitialDocuments);
  const [activeDocId, setActiveDocId] = useState<string>(() => loadInitialDocuments()[0].id);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(() => {
    const first = loadInitialDocuments()[0];
    return first.blocks[first.blocks.length - 1]?.id ?? null;
  });

  const [activeView, setActiveView] = useState<ActiveView>('workspace');
  const [showExportModal, setShowExportModal] = useState(false);
  const [preferences, setPreferences] = useState<DictationPreferences>(loadInitialPrefs);
  const [lastCommandLabel, setLastCommandLabel] = useState<string>('');
  const [recentLogs, setRecentLogs] = useState<VoiceActionLog[]>([]);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);

  // Per-session undo/redo history for the active document's blocks
  const [undoStack, setUndoStack] = useState<NoteBlock[][]>([]);
  const [redoStack, setRedoStack] = useState<NoteBlock[][]>([]);

  const demoTimersRef = useRef<number[]>([]);
  const stopListeningRef = useRef<() => void>(() => {});

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0];

  // Keep localStorage synced
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(documents));
    } catch {
      // Ignore quota errors
    }
  }, [documents]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore
    }
  }, [preferences]);

  const updateActiveDocBlocks = useCallback(
    (nextBlocks: NoteBlock[], pushHistory = true) => {
      setDocuments((prev) =>
        prev.map((doc) => {
          if (doc.id !== activeDoc.id) return doc;
          if (pushHistory) {
            setUndoStack((hist) => [...hist.slice(-39), doc.blocks]);
            setRedoStack([]);
          }
          return { ...doc, blocks: nextBlocks, updatedAt: Date.now() };
        })
      );
    },
    [activeDoc.id]
  );

  const handleUndo = useCallback(() => {
    setUndoStack((prevUndo) => {
      if (prevUndo.length === 0) return prevUndo;
      const previousBlocks = prevUndo[prevUndo.length - 1];
      setDocuments((docs) =>
        docs.map((doc) => {
          if (doc.id !== activeDoc.id) return doc;
          setRedoStack((r) => [...r.slice(-39), doc.blocks]);
          return { ...doc, blocks: previousBlocks, updatedAt: Date.now() };
        })
      );
      setActiveBlockId(previousBlocks[previousBlocks.length - 1]?.id ?? null);
      setLastCommandLabel('Undo');
      if (preferences.soundCues) playCommandChime('undo');
      return prevUndo.slice(0, -1);
    });
  }, [activeDoc.id, preferences.soundCues]);

  const handleRedo = useCallback(() => {
    setRedoStack((prevRedo) => {
      if (prevRedo.length === 0) return prevRedo;
      const restoredBlocks = prevRedo[prevRedo.length - 1];
      setDocuments((docs) =>
        docs.map((doc) => {
          if (doc.id !== activeDoc.id) return doc;
          setUndoStack((u) => [...u.slice(-39), doc.blocks]);
          return { ...doc, blocks: restoredBlocks, updatedAt: Date.now() };
        })
      );
      setActiveBlockId(restoredBlocks[restoredBlocks.length - 1]?.id ?? null);
      setLastCommandLabel('Redo');
      if (preferences.soundCues) playCommandChime('command');
      return prevRedo.slice(0, -1);
    });
  }, [activeDoc.id, preferences.soundCues]);

  const activeDocRef = useRef(activeDoc);
  const activeBlockIdRef = useRef(activeBlockId);
  const preferencesRef = useRef(preferences);

  useEffect(() => {
    activeDocRef.current = activeDoc;
  }, [activeDoc]);

  useEffect(() => {
    activeBlockIdRef.current = activeBlockId;
  }, [activeBlockId]);

  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  const handleVoiceUtterance = useCallback(
    (utterance: string) => {
      const currentDoc = activeDocRef.current;
      const currentBlockId = activeBlockIdRef.current;
      const prefs = preferencesRef.current;

      const result = processVoiceUtterance(
        currentDoc.blocks,
        currentBlockId,
        utterance,
        prefs
      );

      if (result.shouldStopListening) {
        stopListeningRef.current();
        setLastCommandLabel(result.lastCommandLabel);
        if (prefs.soundCues) playCommandChime('stop');
        setRecentLogs((prev) => [
          {
            id: createBlockId(),
            spokenText: utterance,
            commandSummary: result.lastCommandLabel,
            timestamp: Date.now(),
          },
          ...prev.slice(0, 19),
        ]);
        return;
      }

      if (result.shouldUndo) {
        handleUndo();
        setRecentLogs((prev) => [
          {
            id: createBlockId(),
            spokenText: utterance,
            commandSummary: 'Undo',
            timestamp: Date.now(),
          },
          ...prev.slice(0, 19),
        ]);
        return;
      }

      if (result.shouldRedo) {
        handleRedo();
        setRecentLogs((prev) => [
          {
            id: createBlockId(),
            spokenText: utterance,
            commandSummary: 'Redo',
            timestamp: Date.now(),
          },
          ...prev.slice(0, 19),
        ]);
        return;
      }

      if (result.didMutate) {
        updateActiveDocBlocks(result.blocks, true);
        setActiveBlockId(result.activeBlockId);
        // Auto-populate untitled doc title if first heading was dictated
        if (
          !currentDoc.title.trim() &&
          result.blocks.length > 0 &&
          result.blocks[0].type === 'heading1' &&
          result.blocks[0].content.trim()
        ) {
          const inferredTitle = result.blocks[0].content.replace(/[*_=`]/g, '').trim();
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === currentDoc.id && !d.title.trim()
                ? { ...d, title: inferredTitle }
                : d
            )
          );
        }
        if (prefs.soundCues) playCommandChime('command');
      }

      if (result.lastCommandLabel) {
        setLastCommandLabel(result.lastCommandLabel);
        setRecentLogs((prev) => [
          {
            id: createBlockId(),
            spokenText: utterance,
            commandSummary: result.lastCommandLabel,
            timestamp: Date.now(),
          },
          ...prev.slice(0, 19),
        ]);
      }
    },
    [handleRedo, handleUndo, updateActiveDocBlocks]
  );

  const speech = useSpeechDictation({
    language: preferences.language,
    continuous: preferences.continuousMode,
    onFinalTranscript: handleVoiceUtterance,
    onStateChange: (listening) => {
      if (preferencesRef.current.soundCues) {
        playCommandChime(listening ? 'start' : 'stop');
      }
    },
  });

  useEffect(() => {
    stopListeningRef.current = speech.stopListening;
  }, [speech.stopListening]);

  // Global keyboard shortcuts (Alt+M toggle mic, Ctrl/Cmd+Z undo, Ctrl/Cmd+Y redo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        speech.toggleListening();
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTextField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isTextField) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
      ) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo, speech]);

  const stopDemoPlayback = useCallback(() => {
    for (const id of demoTimersRef.current) {
      window.clearTimeout(id);
    }
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      for (const id of demoTimersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const handleCreateDoc = useCallback(() => {
    stopDemoPlayback();
    const now = Date.now();
    const newDoc: StudyDocument = {
      id: `doc_${now.toString(36)}`,
      title: '',
      sourceLabel: '',
      blocks: [],
      createdAt: now,
      updatedAt: now,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setActiveDocId(newDoc.id);
    setActiveBlockId(null);
    setUndoStack([]);
    setRedoStack([]);
    setActiveView('workspace');
  }, [stopDemoPlayback]);

  const handleToggleDemo = useCallback(() => {
    if (isDemoPlaying) {
      stopDemoPlayback();
      return;
    }

    // Create a clean demo note so the user's current note isn't cluttered
    const now = Date.now();
    const demoDoc: StudyDocument = {
      id: `doc_demo_${now.toString(36)}`,
      title: 'Live Voice Dictation Demo',
      sourceLabel: 'Interactive DictaNote Walkthrough',
      blocks: [],
      createdAt: now,
      updatedAt: now,
    };

    setDocuments((prev) => [demoDoc, ...prev]);
    setActiveDocId(demoDoc.id);
    setActiveBlockId(null);
    setUndoStack([]);
    setRedoStack([]);
    setActiveView('workspace');
    setIsDemoPlaying(true);

    // Sync ref immediately for timed callbacks
    activeDocRef.current = demoDoc;
    activeBlockIdRef.current = null;

    LIVE_DEMO_SCRIPT.forEach((line, idx) => {
      const timerId = window.setTimeout(() => {
        handleVoiceUtterance(line);
        if (idx === LIVE_DEMO_SCRIPT.length - 1) {
          setIsDemoPlaying(false);
        }
      }, idx * 950 + 200);
      demoTimersRef.current.push(timerId);
    });
  }, [handleVoiceUtterance, isDemoPlaying, stopDemoPlayback]);

  const handleSelectDoc = (docId: string) => {
    stopDemoPlayback();
    setActiveDocId(docId);
    const chosen = documents.find((d) => d.id === docId);
    setActiveBlockId(chosen?.blocks[chosen.blocks.length - 1]?.id ?? null);
    setUndoStack([]);
    setRedoStack([]);
  };

  const handleDeleteDoc = (docId: string) => {
    if (documents.length <= 1) return;
    const remaining = documents.filter((d) => d.id !== docId);
    setDocuments(remaining);
    if (activeDocId === docId) {
      setActiveDocId(remaining[0].id);
      setActiveBlockId(remaining[0].blocks[remaining[0].blocks.length - 1]?.id ?? null);
      setUndoStack([]);
      setRedoStack([]);
    }
  };

  const handleUpdateTitle = (title: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === activeDoc.id ? { ...doc, title, updatedAt: Date.now() } : doc
      )
    );
  };

  const handleUpdateSource = (sourceLabel: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === activeDoc.id ? { ...doc, sourceLabel, updatedAt: Date.now() } : doc
      )
    );
  };

  const handleUpdateBlock = (
    blockId: string,
    patch: Partial<Pick<NoteBlock, 'type' | 'content'>>
  ) => {
    const updated = activeDoc.blocks.map((b) =>
      b.id === blockId ? { ...b, ...patch } : b
    );
    updateActiveDocBlocks(updated, false);
  };

  const handleDeleteBlock = (blockId: string) => {
    const idx = activeDoc.blocks.findIndex((b) => b.id === blockId);
    const updated = activeDoc.blocks.filter((b) => b.id !== blockId);
    updateActiveDocBlocks(updated, true);
    if (activeBlockId === blockId) {
      setActiveBlockId(updated[Math.max(0, idx - 1)]?.id ?? null);
    }
  };

  const handleMoveBlock = (blockId: string, direction: 'up' | 'down') => {
    const idx = activeDoc.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeDoc.blocks.length) return;
    const copy = [...activeDoc.blocks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    updateActiveDocBlocks(copy, true);
  };

  const handleAddBlock = (type: BlockType) => {
    const created: NoteBlock = {
      id: createBlockId(),
      type,
      content: '',
      createdAt: Date.now(),
    };
    const updated = [...activeDoc.blocks, created];
    updateActiveDocBlocks(updated, true);
    setActiveBlockId(created.id);
  };

  const handleJumpToBlock = (blockId: string) => {
    setActiveBlockId(blockId);
    const el = document.getElementById(`block-${blockId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleTryFromManual = (utterance: string) => {
    setActiveView('workspace');
    window.setTimeout(() => {
      handleVoiceUtterance(utterance);
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#18181B]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenExport={() => setShowExportModal(true)}
        isListening={speech.isListening}
        onToggleDictation={() => {
          if (activeView !== 'workspace') setActiveView('workspace');
          speech.toggleListening();
        }}
      />

      <main className="flex-1">
        {activeView === 'workspace' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row items-start gap-6">
            <div className="w-full lg:w-auto order-2 lg:order-1">
              <NotesSidebar
                documents={documents}
                activeDocId={activeDoc.id}
                activeBlocks={activeDoc.blocks}
                onSelectDoc={handleSelectDoc}
                onCreateDoc={handleCreateDoc}
                onDeleteDoc={handleDeleteDoc}
                onJumpToBlock={handleJumpToBlock}
              />
            </div>

            <div className="flex-1 min-w-0 w-full order-1 lg:order-2">
              <DictationBar
                isListening={speech.isListening}
                isSupported={speech.isSupported}
                interimTranscript={speech.interimTranscript}
                lastCommandLabel={lastCommandLabel}
                errorMessage={speech.errorMessage}
                preferences={preferences}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                isDemoPlaying={isDemoPlaying}
                onToggleListening={speech.toggleListening}
                onSubmitVoiceText={handleVoiceUtterance}
                onUpdatePreferences={(patch) =>
                  setPreferences((prev) => ({ ...prev, ...patch }))
                }
                onUndo={handleUndo}
                onRedo={handleRedo}
                onToggleDemo={handleToggleDemo}
                onClearError={speech.clearError}
              />

              <ManuscriptEditor
                doc={activeDoc}
                activeBlockId={activeBlockId}
                interimTranscript={speech.interimTranscript}
                isListening={speech.isListening}
                onSelectBlock={setActiveBlockId}
                onUpdateTitle={handleUpdateTitle}
                onUpdateSource={handleUpdateSource}
                onUpdateBlock={handleUpdateBlock}
                onDeleteBlock={handleDeleteBlock}
                onMoveBlock={handleMoveBlock}
                onAddBlock={handleAddBlock}
                onStartDictation={speech.startListening}
                onRunQuickSample={handleVoiceUtterance}
              />
            </div>

            <div className="w-full xl:w-auto order-3">
              <CommandDrawer
                recentLogs={recentLogs}
                onQuickTrigger={handleVoiceUtterance}
                onOpenManual={() => setActiveView('manual')}
              />
            </div>
          </div>
        )}

        {activeView === 'revision' && (
          <RevisionView
            doc={activeDoc}
            onBackToWorkspace={() => setActiveView('workspace')}
          />
        )}

        {activeView === 'manual' && (
          <UserManualView
            onBackToWorkspace={() => setActiveView('workspace')}
            onTryCommandInWorkspace={handleTryFromManual}
          />
        )}
      </main>

      {showExportModal && (
        <ExportModal doc={activeDoc} onClose={() => setShowExportModal(false)} />
      )}
    </div>
  );
}
