import test from 'node:test';
import assert from 'node:assert/strict';
import { processVoiceUtterance } from './voiceParser';
import type { NoteBlock } from '../types/note';

test('creates heading with spoken content in one breath', () => {
  const res = processVoiceUtterance([], null, 'heading cellular respiration');
  assert.equal(res.blocks.length, 1);
  assert.equal(res.blocks[0].type, 'heading1');
  assert.equal(res.blocks[0].content, 'Cellular Respiration');
  assert.equal(res.didMutate, true);
});

test('supports standalone command followed by next utterance', () => {
  const step1 = processVoiceUtterance([], null, 'heading');
  assert.equal(step1.blocks.length, 1);
  assert.equal(step1.blocks[0].type, 'heading1');
  assert.equal(step1.blocks[0].content, '');

  const step2 = processVoiceUtterance(step1.blocks, step1.activeBlockId, 'gradient descent intuition');
  assert.equal(step2.blocks.length, 1);
  assert.equal(step2.blocks[0].type, 'heading1');
  assert.equal(step2.blocks[0].content, 'Gradient Descent Intuition');
});

test('splits continuous multi-command speech stream accurately', () => {
  const res = processVoiceUtterance(
    [],
    null,
    'heading mitosis paragraph cells divide into identical daughters bullet point prophase condenses chromosomes bullet point telophase forms new nuclei'
  );
  assert.equal(res.blocks.length, 4);
  assert.equal(res.blocks[0].type, 'heading1');
  assert.equal(res.blocks[0].content, 'Mitosis');
  assert.equal(res.blocks[1].type, 'paragraph');
  assert.equal(res.blocks[1].content, 'Cells divide into identical daughters');
  assert.equal(res.blocks[2].type, 'bullet');
  assert.equal(res.blocks[2].content, 'Prophase condenses chromosomes');
  assert.equal(res.blocks[3].type, 'bullet');
  assert.equal(res.blocks[3].content, 'Telophase forms new nuclei');
});

test('avoids false-positive splitting when keywords are natural prose', () => {
  const res = processVoiceUtterance(
    [],
    null,
    'paragraph the heading of this section explains how a bullet moves through air'
  );
  assert.equal(res.blocks.length, 1);
  assert.equal(res.blocks[0].type, 'paragraph');
  assert.equal(
    res.blocks[0].content,
    'The heading of this section explains how a bullet moves through air'
  );
});

test('retrospectively bolds an existing phrase in the active block', () => {
  const initial: NoteBlock[] = [
    {
      id: 'b1',
      type: 'paragraph',
      content: 'The brain rewires itself through neural plasticity over time',
      createdAt: 1,
    },
  ];
  const res = processVoiceUtterance(initial, 'b1', 'bold neural plasticity');
  assert.equal(
    res.blocks[0].content,
    'The brain rewires itself through **neural plasticity** over time'
  );
});

test('appends bolded phrase when it does not already exist in the active block', () => {
  const initial: NoteBlock[] = [
    {
      id: 'b1',
      type: 'paragraph',
      content: 'Key enzyme:',
      createdAt: 1,
    },
  ];
  const res = processVoiceUtterance(initial, 'b1', 'bold ATP synthase');
  assert.equal(res.blocks[0].content, 'Key enzyme: **ATP synthase**');
});

test('supports bounded inline formatting and spoken punctuation', () => {
  const res = processVoiceUtterance(
    [],
    null,
    'paragraph start bold active transport end bold requires energy comma whereas start highlight passive diffusion end highlight does not period'
  );
  assert.equal(res.blocks.length, 1);
  assert.equal(
    res.blocks[0].content,
    '**Active transport** requires energy, whereas ==passive diffusion== does not.'
  );
});

test('supports bold last word, scratch that, undo, and stop listening', () => {
  const initial: NoteBlock[] = [
    {
      id: 'b1',
      type: 'paragraph',
      content: 'First sentence. Second sentence here.',
      createdAt: 1,
    },
  ];

  const boldLast = processVoiceUtterance(initial, 'b1', 'bold last word');
  assert.equal(boldLast.blocks[0].content, 'First sentence. Second sentence **here**.');

  const scratched = processVoiceUtterance(initial, 'b1', 'scratch that');
  assert.equal(scratched.blocks[0].content, 'First sentence.');

  const undo = processVoiceUtterance(initial, 'b1', 'undo');
  assert.equal(undo.shouldUndo, true);

  const stop = processVoiceUtterance(initial, 'b1', 'stop listening');
  assert.equal(stop.shouldStopListening, true);
});

test('handles numbered points, key takeaways, formulas, and dividers', () => {
  const step1 = processVoiceUtterance([], null, 'numbered point Read the main overview');
  const step2 = processVoiceUtterance(step1.blocks, step1.activeBlockId, 'next line Clarify hard terms');
  const step3 = processVoiceUtterance(step2.blocks, step2.activeBlockId, 'key takeaway Speaking reinforces memory');
  const step4 = processVoiceUtterance(step3.blocks, step3.activeBlockId, 'formula E = mc^2');
  const step5 = processVoiceUtterance(step4.blocks, step4.activeBlockId, 'divider');

  assert.equal(step5.blocks.map((b) => b.type).join(','), 'numbered,numbered,callout,code,divider');
  assert.equal(step5.blocks[2].content, 'Speaking reinforces memory');
  assert.equal(step5.blocks[3].content, 'E = mc^2');
});
