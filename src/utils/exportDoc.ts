import type { NoteBlock, StudyDocument } from '../types/note';

export interface InlineToken {
  type: 'text' | 'bold' | 'italic' | 'highlight' | 'underline' | 'code';
  value: string;
}

/**
 * Parses our lightweight inline markup (**bold**, *italic*, ==highlight==, __underline__, `code`)
 * into safe tokens for React rendering and HTML/Word exports (zero raw innerHTML injection).
 */
export function parseInlineTokens(content: string): InlineToken[] {
  if (!content) return [];

  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|==[^=]+==|__[^_]+__|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: content.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('==') && raw.endsWith('==')) {
      tokens.push({ type: 'highlight', value: raw.slice(2, -2) });
    } else if (raw.startsWith('__') && raw.endsWith('__')) {
      tokens.push({ type: 'underline', value: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < content.length) {
    tokens.push({ type: 'text', value: content.slice(lastIndex) });
  }

  return tokens;
}

export function stripInlineMarkup(content: string): string {
  return parseInlineTokens(content)
    .map((t) => t.value)
    .join('');
}

export function countDocumentWords(blocks: NoteBlock[]): number {
  let total = 0;
  for (const block of blocks) {
    if (block.type === 'divider') continue;
    const plain = stripInlineMarkup(block.content).trim();
    if (!plain) continue;
    total += plain.split(/\s+/).length;
  }
  return total;
}

export function extractKeyTerms(blocks: NoteBlock[]): Array<{ term: string; style: 'bold' | 'highlight'; blockId: string }> {
  const seen = new Set<string>();
  const results: Array<{ term: string; style: 'bold' | 'highlight'; blockId: string }> = [];

  for (const block of blocks) {
    for (const token of parseInlineTokens(block.content)) {
      if (token.type === 'bold' || token.type === 'highlight') {
        const key = token.value.trim().toLowerCase();
        if (key && !seen.has(key)) {
          seen.add(key);
          results.push({ term: token.value.trim(), style: token.type, blockId: block.id });
        }
      }
    }
  }
  return results;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function tokensToHtml(content: string): string {
  return parseInlineTokens(content)
    .map((token) => {
      const safe = escapeHtml(token.value);
      switch (token.type) {
        case 'bold':
          return `<strong>${safe}</strong>`;
        case 'italic':
          return `<em>${safe}</em>`;
        case 'highlight':
          return `<mark style="background:#FEF3C7;padding:0 3px;border-radius:2px;">${safe}</mark>`;
        case 'underline':
          return `<u>${safe}</u>`;
        case 'code':
          return `<code style="font-family:monospace;background:#F4F4F5;padding:1px 4px;border-radius:3px;">${safe}</code>`;
        default:
          return safe;
      }
    })
    .join('');
}

export function exportToMarkdown(doc: StudyDocument): string {
  const lines: string[] = [];
  if (doc.title.trim()) {
    lines.push(`# ${doc.title.trim()}`);
    if (doc.sourceLabel.trim()) {
      lines.push(`*Source: ${doc.sourceLabel.trim()}*`);
    }
    lines.push('');
  }

  let numberedIndex = 0;

  for (const block of doc.blocks) {
    if (block.type !== 'numbered') {
      numberedIndex = 0;
    }

    const text = block.content.trim();
    switch (block.type) {
      case 'heading1':
        if (text) lines.push(`# ${text}`, '');
        break;
      case 'heading2':
        if (text) lines.push(`## ${text}`, '');
        break;
      case 'heading3':
        if (text) lines.push(`### ${text}`, '');
        break;
      case 'paragraph':
        if (text) lines.push(text, '');
        break;
      case 'bullet':
        if (text) lines.push(`- ${text}`);
        break;
      case 'numbered':
        numberedIndex += 1;
        if (text) lines.push(`${numberedIndex}. ${text}`);
        break;
      case 'callout':
        if (text) lines.push(`> **Key Takeaway:** ${text}`, '');
        break;
      case 'code':
        if (text) lines.push('```', text, '```', '');
        break;
      case 'divider':
        lines.push('---', '');
        break;
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export function exportToRichHtml(doc: StudyDocument): string {
  const parts: string[] = [];

  if (doc.title.trim()) {
    parts.push(`<h1 style="font-family:Georgia,serif;font-size:24pt;margin:0 0 6pt 0;color:#111827;">${escapeHtml(doc.title.trim())}</h1>`);
    if (doc.sourceLabel.trim()) {
      parts.push(`<p style="font-family:Arial,sans-serif;font-size:10pt;color:#6B7280;margin:0 0 18pt 0;">Source: ${escapeHtml(doc.sourceLabel.trim())}</p>`);
    }
  }

  let i = 0;
  while (i < doc.blocks.length) {
    const block = doc.blocks[i];

    if (block.type === 'bullet') {
      const items: string[] = [];
      while (i < doc.blocks.length && doc.blocks[i].type === 'bullet') {
        if (doc.blocks[i].content.trim()) {
          items.push(`<li style="margin:4pt 0;">${tokensToHtml(doc.blocks[i].content)}</li>`);
        }
        i += 1;
      }
      if (items.length > 0) {
        parts.push(`<ul style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.6;margin:8pt 0 12pt 20pt;">${items.join('')}</ul>`);
      }
      continue;
    }

    if (block.type === 'numbered') {
      const items: string[] = [];
      while (i < doc.blocks.length && doc.blocks[i].type === 'numbered') {
        if (doc.blocks[i].content.trim()) {
          items.push(`<li style="margin:4pt 0;">${tokensToHtml(doc.blocks[i].content)}</li>`);
        }
        i += 1;
      }
      if (items.length > 0) {
        parts.push(`<ol style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.6;margin:8pt 0 12pt 20pt;">${items.join('')}</ol>`);
      }
      continue;
    }

    const htmlContent = tokensToHtml(block.content);
    switch (block.type) {
      case 'heading1':
        if (block.content.trim()) {
          parts.push(`<h1 style="font-family:Georgia,serif;font-size:19pt;margin:18pt 0 6pt 0;color:#111827;">${htmlContent}</h1>`);
        }
        break;
      case 'heading2':
        if (block.content.trim()) {
          parts.push(`<h2 style="font-family:Georgia,serif;font-size:15pt;margin:14pt 0 6pt 0;color:#1F2937;">${htmlContent}</h2>`);
        }
        break;
      case 'heading3':
        if (block.content.trim()) {
          parts.push(`<h3 style="font-family:Arial,sans-serif;font-size:12.5pt;font-weight:bold;margin:12pt 0 4pt 0;color:#1F2937;">${htmlContent}</h3>`);
        }
        break;
      case 'paragraph':
        if (block.content.trim()) {
          parts.push(`<p style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.65;margin:0 0 10pt 0;color:#18181B;">${htmlContent}</p>`);
        }
        break;
      case 'callout':
        if (block.content.trim()) {
          parts.push(
            `<div style="background:#F5F5F4;border:1px solid #D6D3D1;padding:10pt 12pt;margin:10pt 0;border-radius:4px;font-family:Arial,sans-serif;font-size:10.5pt;line-height:1.55;"><strong>Key Takeaway:</strong> ${htmlContent}</div>`
          );
        }
        break;
      case 'code':
        if (block.content.trim()) {
          parts.push(
            `<pre style="font-family:Consolas,monospace;font-size:10pt;background:#F4F4F5;border:1px solid #E4E4E7;padding:10pt;margin:10pt 0;white-space:pre-wrap;">${escapeHtml(block.content)}</pre>`
          );
        }
        break;
      case 'divider':
        parts.push(`<hr style="border:none;border-top:1px solid #D4D4D8;margin:14pt 0;" />`);
        break;
    }

    i += 1;
  }

  return parts.join('\n');
}

export function exportToWordDocument(doc: StudyDocument): string {
  const body = exportToRichHtml(doc);
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(doc.title || 'Study Notes')}</title>
</head>
<body style="margin:36pt;color:#18181B;">
${body}
</body>
</html>`;
}
