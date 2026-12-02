import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CHATS,
  chatTitle,
  compactMessages,
  parseChats,
  removeChat,
  upsertChat,
  type SavedMessage,
} from './chat-history.ts';

const ask = (content: string): SavedMessage => ({ role: 'user', content });
const answer = (content: string): SavedMessage => ({ role: 'assistant', content });

test('the title is the first question, shortened', () => {
  assert.equal(chatTitle([ask('What is NPV?'), answer('...')]), 'What is NPV?');
  assert.equal(chatTitle([ask('x'.repeat(80))]), `${'x'.repeat(50)}…`);
  assert.equal(chatTitle([]), 'New chat');
});

test('saving the same chat again replaces it and moves it to the top', () => {
  const a = upsertChat([], 'a', [ask('one')], 1);
  const b = upsertChat(a, 'b', [ask('two')], 2);
  const a2 = upsertChat(b, 'a', [ask('one'), answer('yes')], 3);
  assert.deepEqual(a2.map((c) => c.id), ['a', 'b']);
  assert.equal(a2[0].messages.length, 2);
});

test('only the newest chats are kept', () => {
  let chats = upsertChat([], 'c0', [ask('q')], 0);
  for (let i = 1; i <= MAX_CHATS; i++) chats = upsertChat(chats, `c${i}`, [ask('q')], i);
  assert.equal(chats.length, MAX_CHATS);
  assert.ok(!chats.some((c) => c.id === 'c0'));
});

test('source passages are cut short when saved', () => {
  const [saved] = compactMessages([
    {
      role: 'assistant',
      content: 'a',
      sources: [{ text: 'y'.repeat(500), score: 0.5, filename: 'f.pdf', document_id: 'd' }],
    },
  ]);
  assert.equal(saved.sources?.[0].text.length, 200);
});

test('deleting removes only that chat', () => {
  const chats = upsertChat(upsertChat([], 'a', [ask('1')], 1), 'b', [ask('2')], 2);
  assert.deepEqual(removeChat(chats, 'a').map((c) => c.id), ['b']);
});

test('broken or missing stored data gives an empty list', () => {
  assert.deepEqual(parseChats(null), []);
  assert.deepEqual(parseChats('not json'), []);
  assert.deepEqual(parseChats('{"a":1}'), []);
  assert.deepEqual(parseChats('[{"id":1}]'), []);
});

test('a saved list reads back as it was saved', () => {
  const chats = upsertChat([], 'a', [ask('hi'), answer('hello')], 5);
  assert.deepEqual(parseChats(JSON.stringify(chats)), chats);
});
