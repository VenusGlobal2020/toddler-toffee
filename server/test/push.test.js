import test from 'node:test';
import assert from 'node:assert/strict';
import { sendPush, setMessaging } from '../src/push.js';
import { Subscriber, Notification } from '../src/models.js';

test('push is sent in batches of 500 and dead tokens are removed', async () => {
  const tokens = Array.from({ length: 1201 }, (_, i) => `token-${i}`);
  Subscriber.find = () => ({ select: () => ({ lean: () => ({ cursor: async function* () { for (const token of tokens) yield { token }; } }) }) });
  let removed = [];
  Subscriber.deleteMany = async (q) => { removed = q.token.$in; };
  Notification.create = async () => {};
  const sizes = [];
  setMessaging({
    sendEachForMulticast: async ({ tokens: t }) => {
      sizes.push(t.length);
      const responses = t.map((x) => (x === 'token-7' ? { success: false, error: { code: 'messaging/registration-token-not-registered' } } : { success: true }));
      return { responses, successCount: responses.filter((r) => r.success).length, failureCount: responses.filter((r) => !r.success).length };
    },
  });
  const result = await sendPush({ kind: 'custom', title: 'Hi', body: 'There' });
  assert.deepEqual(sizes, [500, 500, 201]);
  assert.deepEqual(result, { sent: 1200, failed: 1 });
  assert.deepEqual(removed, ['token-7']);
});