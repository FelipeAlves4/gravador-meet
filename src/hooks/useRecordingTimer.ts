import { useEffect, useState } from "react";
import { recordedDuration } from "../utils/formatDuration";

export function useRecordingTimer(startedAt: number | null, accumulatedMs: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    if (startedAt === null) return;
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [startedAt, accumulatedMs]);

  return recordedDuration(startedAt, accumulatedMs, now);
}
