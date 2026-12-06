import test from 'node:test';
import assert from 'node:assert/strict';
import { conversationKey } from './chatController.js';

test('conversation keys are deterministic regardless of participant order', () => {
  assert.equal(conversationKey('user-b', 'user-a'), 'user-a:user-b');
  assert.equal(conversationKey('user-a', 'user-b'), 'user-a:user-b');
});
