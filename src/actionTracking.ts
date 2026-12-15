import { actionId, type Meeting, type Summary } from './model';

/** Carry tracking forward only when a previous action has one unambiguous successor. */
export function reconcileActionTracking(previous: Meeting, summary: Summary) {
  const before = previous.summary?.highlights.filter(item => item.kind === 'action') ?? [];
  const after = summary.highlights.filter(item => item.kind === 'action');
  const proposals = before.flatMap(item => {
    const oldKey = actionId(item);
    const exact = after.filter(next => actionId(next) === oldKey);
    const matches = exact.length ? exact : after.filter(next =>
      JSON.stringify(next.turnIds) === JSON.stringify(item.turnIds) && item.text.includes(next.text));
    return matches.length === 1 ? [{ oldKey, newKey: actionId(matches[0]) }] : [];
  });
  const unique = proposals.filter(proposal =>
    proposals.filter(other => other.newKey === proposal.newKey).length === 1);
  const completed = unique.filter(({ oldKey }) => previous.completed.includes(oldKey)).map(({ newKey }) => newKey);
  const actionOwners = Object.fromEntries(unique.flatMap(({ oldKey, newKey }) =>
    previous.actionOwners?.[oldKey] ? [[newKey, previous.actionOwners[oldKey]]] : []));
  const retained = new Set(unique.map(({ oldKey }) => oldKey));
  const needsReview = [...previous.completed, ...Object.keys(previous.actionOwners ?? {})]
    .some(key => !retained.has(key));
  return { completed, actionOwners, needsReview };
}
