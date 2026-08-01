export function sanitizeFilename(value: string, fallback = defaultRecordingName()): string {
  const withoutExtension = value.trim().replace(/(?:\.webm)+$/i, "");
  const sanitized = withoutExtension
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^\.+|\.+$/g, "")
    .trim();

  return `${sanitized || fallback.replace(/\.webm$/i, "")}.webm`;
}

export function defaultRecordingName(date = new Date()): string {
  const pad = (number: number) => String(number).padStart(2, "0");
  return `reuniao-meet-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}-${pad(date.getMinutes())}.webm`;
}
