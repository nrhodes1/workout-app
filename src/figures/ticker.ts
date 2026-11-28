type Tick = (now: number) => void;

const subscribers = new Set<Tick>();
let handle = 0;

function loop(now: number) {
  handle = 0;
  if (subscribers.size === 0) return;
  // Copy so a subscriber can unsubscribe while we iterate.
  for (const fn of [...subscribers]) fn(now);
  if (subscribers.size > 0) handle = requestAnimationFrame(loop);
}

/** One shared requestAnimationFrame loop for every running figure; it stops when none are subscribed. */
export function subscribe(fn: Tick): () => void {
  subscribers.add(fn);
  if (!handle) handle = requestAnimationFrame(loop);
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && handle) {
      cancelAnimationFrame(handle);
      handle = 0;
    }
  };
}

export function runningCount(): number {
  return subscribers.size;
}
