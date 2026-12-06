import { useEffect, useState } from 'react';
import { X, Copy, Check, FileDown, Printer, FileText } from 'lucide-react';
import type { StudyDocument } from '../types/note';
import {
  exportToMarkdown,
  exportToRichHtml,
  exportToWordDocument,
} from '../utils/exportDoc';

interface ExportModalProps {
  doc: StudyDocument;
  onClose: () => void;
}

export function ExportModal({ doc, onClose }: ExportModalProps) {
  const [copiedFormat, setCopiedFormat] = useState<'rich' | 'markdown' | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);
  const markdownPreview = exportToMarkdown(doc);
  const safeFilename = (doc.title.trim() || 'study-notes')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyRichText = async () => {
    const html = exportToRichHtml(doc);
    const plain = markdownPreview;
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(plain);
      }
      setCopiedFormat('rich');
      window.setTimeout(() => setCopiedFormat(null), 2400);
    } catch {
      try {
        await navigator.clipboard.writeText(plain);
        setCopiedFormat('rich');
        window.setTimeout(() => setCopiedFormat(null), 2400);
      } catch {
        // Fallback ignored if clipboard blocked in headless context
      }
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownPreview);
      setCopiedFormat('markdown');
      window.setTimeout(() => setCopiedFormat(null), 2400);
    } catch {
      // Ignore
    }
  };

  const handleDownloadWord = () => {
    const wordHtml = exportToWordDocument(doc);
    triggerDownload(wordHtml, `${safeFilename}.doc`, 'application/msword;charset=utf-8');
  };

  const handleDownloadMarkdown = () => {
    triggerDownload(markdownPreview, `${safeFilename}.md`, 'text/markdown;charset=utf-8');
  };

  const handlePrintPdf = () => {
    onClose();
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="export-modal-title" className="font-display text-lg font-semibold text-zinc-950">
              Export Study Notes
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Move directly into Google Docs, Microsoft Word, Notion, or PDF without reformatting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-stone-100 rounded-lg"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Export Actions Grid */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleCopyRichText}
              className="flex items-start gap-3 p-3.5 text-left border border-stone-200 hover:border-blue-600 hover:bg-blue-50/40 rounded-lg transition-colors"
            >
              {copiedFormat === 'rich' ? (
                <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-semibold text-zinc-900">
                  {copiedFormat === 'rich' ? 'Copied Formatted Text' : 'Copy for Google Docs / Word'}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Preserves headings, bullets, bold, and highlights on paste.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="flex items-start gap-3 p-3.5 text-left border border-stone-200 hover:border-blue-600 hover:bg-blue-50/40 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-zinc-900">Download Word (.doc)</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Opens natively in Microsoft Word &amp; Google Docs.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex items-start gap-3 p-3.5 text-left border border-stone-200 hover:border-blue-600 hover:bg-blue-50/40 rounded-lg transition-colors"
            >
              <FileDown className="w-4 h-4 text-zinc-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-zinc-900">Download Markdown (.md)</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Clean plain-text markup for Obsidian, Notion, or GitHub.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="flex items-start gap-3 p-3.5 text-left border border-stone-200 hover:border-blue-600 hover:bg-blue-50/40 rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4 text-zinc-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-zinc-900">Print / Save as PDF</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Prints only the clean manuscript sheet without UI chrome.
                </div>
              </div>
            </button>
          </div>

          {/* Markdown Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-zinc-500">Markdown Preview</span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                {copiedFormat === 'markdown' ? 'Copied Markdown' : 'Copy raw Markdown'}
              </button>
            </div>
            <pre className="font-mono-code text-xs leading-relaxed bg-stone-50 border border-stone-200 rounded-lg p-3.5 max-h-44 overflow-auto text-zinc-700 whitespace-pre-wrap">
              {markdownPreview}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
