import { useState } from 'react';
import { Mic, MicOff, Menu, X } from 'lucide-react';
import type { ActiveView } from '../types/note';

interface TopBarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenExport: () => void;
  isListening: boolean;
  onToggleDictation: () => void;
}

export function TopBar({
  activeView,
  onSelectView,
  onOpenExport,
  isListening,
  onToggleDictation,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'workspace', label: 'Workspace' },
    { id: 'revision', label: 'Revision' },
    { id: 'manual', label: 'User Manual' },
  ];

  const handleSelectNav = (id: ActiveView) => {
    onSelectView(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-stone-200/90">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelectNav('workspace')}
          className="font-display text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded"
        >
          DictaNote
        </button>

        {/* Zone 2: Clean single-line text navigation (desktop) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded ${
                  isActive
                    ? 'text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-blue-700"
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenExport}
            className="py-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded"
          >
            Export
          </button>
        </nav>

        {/* Zone 3: Single primary action button (+ mobile menu button on narrow screens) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDictation}
            aria-pressed={isListening}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start Dictation</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-zinc-700 hover:text-zinc-950 hover:bg-stone-200/70 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Narrow / Companion Window Navigation Popover */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-white px-4 py-2.5 flex flex-col gap-1 shadow-sm"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-zinc-700 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenExport();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            Export Notes
          </button>
        </nav>
      )}
    </header>
  );
}
