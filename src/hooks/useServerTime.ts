import { useCallback, useEffect, useState } from 'react';

export function useServerTimeOffset() {
  const [offsetMs, setOffsetMs] = useState<number>(0);
  const [synced, setSynced] = useState<boolean>(false);

  const syncTime = useCallback(async () => {
    const start = Date.now();
    try {
      const res = await fetch('/api/time', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { serverTimeMs?: number };
      const end = Date.now();
      if (typeof data.serverTimeMs === 'number') {
        const midpoint = (start + end) / 2;
        setOffsetMs(Math.round(data.serverTimeMs - midpoint));
        setSynced(true);
      }
    } catch {
      // Fallback safely to 0 offset if transient network failure
    }
  }, []);

  useEffect(() => {
    void syncTime();
    const timer = window.setInterval(() => {
      void syncTime();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [syncTime]);

  const getServerNowMs = useCallback(() => Date.now() + offsetMs, [offsetMs]);

  return { offsetMs, synced, syncTime, getServerNowMs };
}
