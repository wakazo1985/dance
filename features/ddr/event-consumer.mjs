// P01-B-01 / F-DDR: lossless consumer for the isolated runtime's full event history.
// Existing avatarState() keeps its original last-32 projection unchanged.
// Call poll() after every UI/VRM update; it also recovers >32 pending events.
export function createEventConsumer(runtime) {
  if (!runtime || typeof runtime.avatarState !== 'function' || typeof runtime.snapshot !== 'function') {
    throw new TypeError('requires the existing DDR runtime');
  }
  let round = null, cursor = 0;
  function poll() {
    const projected = runtime.avatarState();
    const currentRound = projected.round;
    if (!Number.isSafeInteger(currentRound) || currentRound < 0) {
      throw new RangeError('invalid round');
    }
    const changedRound = currentRound !== round;
    if (changedRound) { round = currentRound; cursor = 0; }
    const history = runtime.snapshot().events;
    if (!Array.isArray(history) || history.length < cursor) {
      throw new Error('event history was truncated within the current round');
    }
    const events = history.slice(cursor).map((event, index) => ({
      ...event,
      noteId: event.id,
      id: cursor + index + 1,
    }));
    cursor = history.length;
    return { ...projected, events, cursor, reset: changedRound };
  }
  return { poll };
}
