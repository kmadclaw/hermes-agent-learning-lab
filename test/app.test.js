import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('includes required Hermes Agent learning concepts', () => {
  for (const text of ['Session memory', 'Persistent memory', 'Skill memory', 'Do → Learn → Improve', '15-task cadence', 'OpenAI-compatible endpoint']) {
    assert.match(main, new RegExp(text.replace(/[→]/g, '.')));
  }
});

test('includes interactive learning blocks', () => {
  for (const text of ['Flashcards', 'Quiz', 'Scenario thinking block', 'Backend selector', 'Messaging selector']) {
    assert.match(main, new RegExp(text));
  }
});

test('uses polished dark design tokens', () => {
  assert.match(css, /radial-gradient/);
  assert.match(css, /--violet/);
  assert.match(css, /flashcard/);
});
