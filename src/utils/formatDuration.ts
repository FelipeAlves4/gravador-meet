export function formatDuration(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1_000));
  const hours = Math.floor(seconds / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  const remainingSeconds = seconds % 60;
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function recordedDuration(
  startedAt: number | null,
  accumulatedMs: number,
  now = Date.now(),
): number {
  return accumulatedMs + (startedAt === null ? 0 : Math.max(0, now - startedAt));
}
