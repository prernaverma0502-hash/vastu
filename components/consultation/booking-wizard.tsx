"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, Download, FileUp, Lock } from "lucide-react";
import { toast } from "sonner";
import type { Consultant, ConsultationService } from "@/lib/data/services";
import { processPayment } from "@/lib/payments";
import { useBookingsStore, type BookingRecord } from "@/lib/stores/bookings-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { formatMoney } from "@/lib/utils/money";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/utils/calendar";
import { cn } from "@/lib/utils/cn";
import { RadioCard } from "@/components/ui/radio-card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/common/rating-stars";

interface BookingWizardProps {
  service: ConsultationService;
  consultants: Consultant[];
}

const BASE_HOURS_UTC = [5, 7, 10, 12, 14]; // 10:30 AM – 7:30 PM IST

export function BookingWizard({ service, consultants }: BookingWizardProps) {
  const currency = useCurrencyStore((s) => s.currency);
  const addBooking = useBookingsStore((s) => s.addBooking);

  const [step, setStep] = React.useState(1);
  const [consultantId, setConsultantId] = React.useState(consultants[0]?.id ?? "");
  const [selectedDateIdx, setSelectedDateIdx] = React.useState(1);
  const [selectedSlotIso, setSelectedSlotIso] = React.useState<string>("");

  // Intake
  const [propertyType, setPropertyType] = React.useState("Apartment");
  const [sizeSqFt, setSizeSqFt] = React.useState("1200");
  const [facingDirection, setFacingDirection] = React.useState("North-East");
  const [city, setCity] = React.useState("");
  const [concerns, setConcerns] = React.useState("");
  const [floorPlanName, setFloorPlanName] = React.useState<string>("");
  const [floorPlanPreview, setFloorPlanPreview] = React.useState<string | null>(null);

  // Payment
  const [paymentMethod, setPaymentMethod] = React.useState<"UPI" | "CARD">("UPI");
  const [processing, setProcessing] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState<BookingRecord | null>(null);

  const userTimezone = React.useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
    []
  );

  const upcomingDays = React.useMemo(() => {
    const base = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i + 1);
      return d;
    });
  }, []);

  const slotsForSelectedDay = React.useMemo(() => {
    const day = upcomingDays[selectedDateIdx] ?? upcomingDays[0]!;
    return BASE_HOURS_UTC.map((hourUtc) => {
      const d = new Date(
        Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hourUtc, 0, 0)
      );
      return d.toISOString();
    });
  }, [upcomingDays, selectedDateIdx]);

  React.useEffect(() => {
    setSelectedSlotIso(slotsForSelectedDay[0] ?? "");
  }, [slotsForSelectedDay]);

  const activeConsultant =
    consultants.find((c) => c.id === consultantId) ?? consultants[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFloorPlanName(file.name);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setFloorPlanPreview(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      setFloorPlanPreview(null);
    }
  };

  const handleConfirmAndPay = async () => {
    if (!activeConsultant || !selectedSlotIso) return;
    setProcessing(true);
    try {
      await processPayment({
        amountPaise: service.pricePaise,
        currency,
        method: paymentMethod,
        customerEmail: "guest@soulandharmony.demo",
      });

      const booking = addBooking({
        serviceSlug: service.slug,
        serviceName: service.name,
        durationMin: service.durationMin,
        consultantName: activeConsultant.name,
        startIso: selectedSlotIso,
        timezone: userTimezone,
        propertyType,
        sizeSqFt,
        facingDirection,
        city: city.trim() || "Online",
        concerns: concerns.trim(),
        floorPlanFileName: floorPlanName || undefined,
        amountPaise: service.pricePaise,
        paymentMethod,
      });

      setConfirmed(booking);
      toast.success("Consultation confirmed (demo)");
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!confirmed) return;
    const ics = buildIcsContent({
      title: `${confirmed.serviceName} with ${confirmed.consultantName}`,
      details: `Booking ${confirmed.bookingNumber} · Soul & Harmony`,
      startIso: confirmed.startIso,
      durationMin: confirmed.durationMin,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${confirmed.bookingNumber}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (confirmed) {
    const gcalUrl = buildGoogleCalendarUrl({
      title: `${confirmed.serviceName} — Soul & Harmony`,
      details: `Booking ${confirmed.bookingNumber} with ${confirmed.consultantName}`,
      startIso: confirmed.startIso,
      durationMin: confirmed.durationMin,
    });

    return (
      <div className="mx-auto max-w-2xl space-y-6 rounded-card border border-brand-border bg-brand-surface p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-brand-bg">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <Badge variant="gold">Confirmed · {confirmed.bookingNumber}</Badge>
        <h2 className="font-serif text-3xl font-semibold text-brand-text">
          Your Session Is Booked
        </h2>
        <p className="text-sm text-brand-muted">
          {confirmed.serviceName} with <strong>{confirmed.consultantName}</strong> on{" "}
          <strong>
            {new Intl.DateTimeFormat(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: confirmed.timezone,
            }).format(new Date(confirmed.startIso))}
          </strong>{" "}
          ({confirmed.timezone}).
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild variant="primary">
            <a href={gcalUrl} target="_blank" rel="noopener noreferrer">
              <Calendar className="h-4 w-4" />
              Add to Google Calendar
            </a>
          </Button>
          <Button variant="secondary" onClick={handleDownloadIcs}>
            <Download className="h-4 w-4" />
            Download .ics
          </Button>
          <Button asChild variant="ghost">
            <Link href="/account/consultations">View in Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8">
      {/* Step Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
            Step {step} of 4 · {service.name}
          </p>
          <p className="text-xs text-brand-muted">
            {service.durationMin} mins · {formatMoney(service.pricePaise, currency)}
          </p>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={cn(
                "h-2 rounded-pill transition-all",
                n === step ? "w-7 bg-brand-green" : n < step ? "w-2.5 bg-brand-gold" : "w-2.5 bg-brand-border"
              )}
            />
          ))}
        </div>
      </div>

      {/* Step 1: Consultant */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-brand-text">
            1. Choose Your Specialist
          </h2>
          <div className="grid gap-3">
            {consultants.map((c) => (
              <RadioCard
                key={c.id}
                selected={consultantId === c.id}
                onClick={() => setConsultantId(c.id)}
                title={c.name}
                description={`${c.role} · ${c.experience} · Languages: ${c.languages.join(", ")}`}
                badge={<RatingStars rating={c.rating} />}
              />
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Date & Timezone Slots */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-brand-text">
              2. Select Date &amp; Time
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-brand-muted">
              <Clock className="h-3.5 w-3.5 text-brand-green" />
              Times shown in your local timezone: <strong>{userTimezone}</strong>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
            {upcomingDays.map((d, idx) => {
              const selected = idx === selectedDateIdx;
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => setSelectedDateIdx(idx)}
                  className={cn(
                    "rounded-card border p-2.5 text-center transition-colors",
                    selected
                      ? "border-brand-green bg-brand-green text-brand-bg"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  <p className="text-[11px] opacity-80">
                    {new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(d)}
                  </p>
                  <p className="font-serif text-lg font-semibold">
                    {new Intl.DateTimeFormat(undefined, { day: "numeric" }).format(d)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {slotsForSelectedDay.map((iso) => {
              const selected = selectedSlotIso === iso;
              const label = new Intl.DateTimeFormat(undefined, {
                hour: "numeric",
                minute: "2-digit",
                timeZone: userTimezone,
              }).format(new Date(iso));
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedSlotIso(iso)}
                  className={cn(
                    "rounded-pill border px-4 py-2 text-sm font-medium transition-colors",
                    selected
                      ? "border-brand-green bg-brand-ivory text-brand-green"
                      : "border-brand-border bg-brand-surface text-brand-text hover:border-brand-gold"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: Intake Form */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-brand-text">
            3. Space &amp; Intake Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="in-type" className="text-xs font-medium text-brand-text">
                Property Type
              </label>
              <Input
                id="in-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                placeholder="Apartment / Independent House / Office"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="in-size" className="text-xs font-medium text-brand-text">
                Approx. Area (sq. ft.)
              </label>
              <Input
                id="in-size"
                value={sizeSqFt}
                onChange={(e) => setSizeSqFt(e.target.value)}
                placeholder="e.g. 1400"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="in-dir" className="text-xs font-medium text-brand-text">
                Entrance Facing Direction
              </label>
              <Input
                id="in-dir"
                value={facingDirection}
                onChange={(e) => setFacingDirection(e.target.value)}
                placeholder="e.g. North-East"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="in-city" className="text-xs font-medium text-brand-text">
                City
              </label>
              <Input
                id="in-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="in-concerns" className="text-xs font-medium text-brand-text">
              Key Questions or Focus Areas
            </label>
            <Textarea
              id="in-concerns"
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              placeholder="Share what you would like to focus on during the session..."
            />
          </div>

          <div className="space-y-2 rounded-card border border-dashed border-brand-border bg-brand-ivory/40 p-4">
            <label
              htmlFor="in-floorplan"
              className="flex cursor-pointer items-center gap-2 text-xs font-medium text-brand-text"
            >
              <FileUp className="h-4 w-4 text-brand-green" />
              <span>Upload Floor Plan (optional · stored locally as file name)</span>
            </label>
            <input
              id="in-floorplan"
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="block w-full text-xs text-brand-muted"
            />
            {floorPlanName && (
              <p className="text-xs font-medium text-brand-green">Selected: {floorPlanName}</p>
            )}
            {floorPlanPreview && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={floorPlanPreview}
                alt="Floor plan preview"
                className="mt-2 max-h-40 rounded-lg border border-brand-border object-contain"
              />
            )}
          </div>
        </div>
      )}

      {/* Step 4: Review & Demo Pay */}
      {step === 4 && (
        <div className="space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-brand-text">
            4. Review &amp; Confirm (Demo Mode)
          </h2>

          <div className="space-y-2 rounded-card border border-brand-border bg-brand-ivory/50 p-4 text-sm">
            <p>
              <strong>Service:</strong> {service.name} ({service.durationMin} mins)
            </p>
            <p>
              <strong>Specialist:</strong> {activeConsultant?.name}
            </p>
            <p>
              <strong>Slot:</strong>{" "}
              {selectedSlotIso
                ? new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: userTimezone,
                  }).format(new Date(selectedSlotIso))
                : "—"}{" "}
              ({userTimezone})
            </p>
            <p>
              <strong>Space:</strong> {propertyType} · {sizeSqFt} sq.ft · {facingDirection}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <RadioCard
              selected={paymentMethod === "UPI"}
              onClick={() => setPaymentMethod("UPI")}
              title="UPI (Demo)"
              description="GPay, PhonePe, Paytm"
            />
            <RadioCard
              selected={paymentMethod === "CARD"}
              onClick={() => setPaymentMethod("CARD")}
              title="Card (Demo)"
              description="Visa, Mastercard"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleConfirmAndPay}
            disabled={processing}
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {processing
              ? "Confirming Demo Booking…"
              : `Pay ${formatMoney(service.pricePaise, currency)} & Confirm`}
          </Button>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between border-t border-brand-border pt-4">
        <Button
          variant="secondary"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
        >
          Back
        </Button>
        {step < 4 && (
          <Button variant="primary" onClick={() => setStep((s) => Math.min(4, s + 1))}>
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}
