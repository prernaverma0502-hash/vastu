"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface BookingRecord {
  bookingNumber: string;
  serviceSlug: string;
  serviceName: string;
  durationMin: number;
  consultantName: string;
  startIso: string;
  timezone: string;
  propertyType: string;
  sizeSqFt: string;
  facingDirection: string;
  city: string;
  concerns: string;
  floorPlanFileName?: string;
  amountPaise: number;
  paymentMethod: string;
  status: "CONFIRMED";
  createdAt: string;
}

interface BookingsState {
  bookings: BookingRecord[];
  addBooking: (
    booking: Omit<BookingRecord, "bookingNumber" | "status" | "createdAt">
  ) => BookingRecord;
}

export const useBookingsStore = create<BookingsState>()(
  persist(
    (set) => ({
      bookings: [],
      addBooking: (input) => {
        const bookingNumber = `BK-${new Date().getFullYear()}-${String(
          Math.floor(1000 + Math.random() * 9000)
        )}`;
        const record: BookingRecord = {
          ...input,
          bookingNumber,
          status: "CONFIRMED",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ bookings: [record, ...state.bookings] }));
        return record;
      },
    }),
    { name: "sh-bookings" }
  )
);
