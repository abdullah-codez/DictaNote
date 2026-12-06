import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countDocumentWords,
  exportToMarkdown,
  exportToRichHtml,
  exportToWordDocument,
  extractKeyTerms,
  parseInlineTokens,
} from './exportDoc';
import type { StudyDocument } from '../types/note';

const sampleDoc: StudyDocument = {
  id: 'doc_1',
  title: 'Attention Mechanisms',
  sourceLabel: 'Research Paper Notes',
  createdAt: 1,
  updatedAt: 1,
  blocks: [
    { id: '1', type: 'heading1', content: 'Scaled Dot-Product Attention', createdAt: 1 },
    {
      id: '2',
      type: 'paragraph',
      content: 'Each token computes **queries**, *keys*, and ==values==.',
      createdAt: 1,
    },
    { id: '3', type: 'bullet', content: 'Divides by `sqrt(d_k)` to stabilize gradients', createdAt: 1 },
    { id: '4', type: 'callout', content: 'Prevents softmax saturation', createdAt: 1 },
  ],
};

test('parses inline formatting tokens accurately', () => {
  const tokens = parseInlineTokens('Uses **bold**, *italic*, ==highlight==, __under__, and `code`');
  assert.deepEqual(
    tokens.map((t) => `${t.type}:${t.value}`),
    [
      'text:Uses ',
      'bold:bold',
      'text:, ',
      'italic:italic',
      'text:, ',
      'highlight:highlight',
      'text:, ',
      'underline:under',
      'text:, and ',
      'code:code',
    ]
  );
});

test('counts words without markdown punctuation inflation and extracts key terms', () => {
  assert.equal(countDocumentWords(sampleDoc.blocks), 19);
  const terms = extractKeyTerms(sampleDoc.blocks);
  assert.deepEqual(
    terms.map((t) => `${t.style}:${t.term}`),
    ['bold:queries', 'highlight:values']
  );
});

test('exports clean Markdown and Word HTML', () => {
  const md = exportToMarkdown(sampleDoc);
  assert.match(md, /# Attention Mechanisms/);
  assert.match(md, /- Divides by `sqrt\(d_k\)`/);
  assert.match(md, /> \*\*Key Takeaway:\*\* Prevents softmax saturation/);

  const html = exportToRichHtml(sampleDoc);
  assert.match(html, /<strong>queries<\/strong>/);
  assert.match(html, /<em>keys<\/em>/);
  assert.match(html, /<mark[^>]*>values<\/mark>/);

  const word = exportToWordDocument(sampleDoc);
  assert.match(word, /xmlns:w="urn:schemas-microsoft-com:office:word"/);
});
