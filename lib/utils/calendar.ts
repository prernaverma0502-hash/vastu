export function buildGoogleCalendarUrl(input: {
  title: string;
  details: string;
  startIso: string;
  durationMin: number;
}): string {
  const start = new Date(input.startIso);
  const end = new Date(start.getTime() + input.durationMin * 60000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    details: input.details,
    dates: `${fmt(start)}/${fmt(end)}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(input: {
  title: string;
  details: string;
  startIso: string;
  durationMin: number;
}): string {
  const start = new Date(input.startIso);
  const end = new Date(start.getTime() + input.durationMin * 60000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Soul & Harmony//Consultation//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@soulandharmony.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${input.title}`,
    `DESCRIPTION:${input.details.replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
