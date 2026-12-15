import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { summarize } from './summarize.ts';

// Metro resolves extensionless TypeScript imports. Resolve this one explicitly
// when exercising the same module with Node's TypeScript support.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === './model' && context.parentURL?.endsWith('/actionTracking.ts')) {
      return nextResolve('./model.ts', context);
    }
    return nextResolve(specifier, context);
  },
});
const { reconcileActionTracking } = await import('./actionTracking.ts');
hooks.deregister();

const turn = (text, id = 't1') => ({ id, start: 10, end: 20, speaker: '1', text });
const key = item => JSON.stringify([item.turnIds, item.text]);
const action = text => ({ kind: 'action', text, turnIds: ['t1'] });
const summary = highlights => ({ topic: 'Planning', highlights });
const previous = (highlights, tracked) => ({
  summary: summary(highlights), completed: [key(tracked)], actionOwners: { [key(tracked)]: 'Sam' },
});

test('brief quotes separate action sentences from the same turn', () => {
  const result = summarize([turn("The room was noisy. I'll send the agenda. We will review the budget.")]);
  const actions = result.highlights.filter(item => item.kind === 'action');
  assert.deepEqual(actions.map(item => item.text), ["I'll send the agenda.", 'We will review the budget.']);
  assert.ok(actions.every(item => item.turnIds[0] === 't1'));
});

test('a unique legacy action retains its owner and completion', () => {
  const legacy = action("The room was noisy. I'll send the agenda.");
  const updated = action("I'll send the agenda.");
  const result = reconcileActionTracking(previous([legacy], legacy), summary([updated]));
  assert.deepEqual(result.completed, [key(updated)]);
  assert.deepEqual(result.actionOwners, { [key(updated)]: 'Sam' });
  assert.equal(result.needsReview, false);
});

test('ambiguous actions require review and never copy tracking to multiple tasks', () => {
  const legacy = action("I'll send the agenda. We will review the budget.");
  const result = reconcileActionTracking(previous([legacy], legacy), summary([
    action("I'll send the agenda."), action('We will review the budget.'),
  ]));
  assert.deepEqual(result.completed, []);
  assert.deepEqual(result.actionOwners, {});
  assert.equal(result.needsReview, true);
});

test('unchanged action tracking survives unrelated transcript corrections', () => {
  const item = action("I'll send the agenda.");
  const result = reconcileActionTracking(previous([item], item), summary([item]));
  assert.deepEqual(result.completed, [key(item)]);
  assert.deepEqual(result.actionOwners, { [key(item)]: 'Sam' });
  assert.equal(result.needsReview, false);
});
