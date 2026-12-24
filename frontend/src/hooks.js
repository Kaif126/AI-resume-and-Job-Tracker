import { useEffect, useState } from 'react';

// Becomes true when something has been loading for longer than `ms`.
// Used to explain the slow first request when the free backend is waking up.
export function useSlow(active, ms = 4000) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(timer);
  }, [active, ms]);

  return slow;
}
