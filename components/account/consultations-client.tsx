"use client";

import Link from "next/link";
import { Calendar, Download } from "lucide-react";
import { useBookingsStore } from "@/lib/stores/bookings-store";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/utils/calendar";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AccountConsultationsClient() {
  const bookings = useBookingsStore((s) => s.bookings);

  const handleDownloadIcs = (b: (typeof bookings)[number]) => {
    const ics = buildIcsContent({
      title: `${b.serviceName} — Soul & Harmony`,
      details: `Booking ${b.bookingNumber} with ${b.consultantName}`,
      startIso: b.startIso,
      durationMin: b.durationMin,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${b.bookingNumber}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="1-on-1 Guidance"
        title="My Consultations"
        subtitle="Upcoming and past Vastu, Feng Shui, and astrology sessions."
      />

      {bookings.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-5 w-5" />}
          title="No consultations booked yet"
          description="Book a 1-on-1 session with our specialists for your home, office, or commercial space."
          action={
            <Button asChild variant="primary">
              <Link href="/consultation">Book a Consultation</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const gcal = buildGoogleCalendarUrl({
              title: `${b.serviceName} — Soul & Harmony`,
              details: `Booking ${b.bookingNumber} with ${b.consultantName}`,
              startIso: b.startIso,
              durationMin: b.durationMin,
            });
            return (
              <div
                key={b.bookingNumber}
                className="flex flex-col justify-between gap-4 rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-brand-text">
                      {b.bookingNumber}
                    </span>
                    <Badge variant="gold">{b.status}</Badge>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-brand-text">
                    {b.serviceName}
                  </h3>
                  <p className="text-xs text-brand-muted">
                    With {b.consultantName} ·{" "}
                    {new Intl.DateTimeFormat(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: b.timezone,
                    }).format(new Date(b.startIso))}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="secondary" size="sm">
                    <a href={gcal} target="_blank" rel="noopener noreferrer">
                      <Calendar className="h-3.5 w-3.5" />
                      Google Calendar
                    </a>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDownloadIcs(b)}>
                    <Download className="h-3.5 w-3.5" />
                    .ics
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
