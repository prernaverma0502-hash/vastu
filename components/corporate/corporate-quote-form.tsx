"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { CORPORATE_TYPES } from "@/lib/data/content";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const corporateQuoteSchema = z.object({
  enquiryType: z.string().min(1),
  company: z.string().trim().min(2, "Company or organization name is required."),
  contactName: z.string().trim().min(2, "Contact name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(8, "Enter a valid phone number."),
  quantity: z.string().trim().min(1, "Estimated quantity is required."),
  budget: z.string().trim().optional(),
  message: z.string().trim().min(10, "Please share a few details about your requirement."),
  website: z.string().optional(), // honeypot
});

type CorporateQuoteValues = z.infer<typeof corporateQuoteSchema>;

export function CorporateQuoteForm({ defaultType = "gifting" }: { defaultType?: string }) {
  const [submittedRef, setSubmittedRef] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CorporateQuoteValues>({
    resolver: zodResolver(corporateQuoteSchema),
    defaultValues: {
      enquiryType: defaultType,
      company: "",
      contactName: "",
      email: "",
      phone: "",
      quantity: "50+",
      budget: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = (values: CorporateQuoteValues) => {
    // Silent bot trap
    if (values.website && values.website.trim().length > 0) {
      setSubmittedRef("B2B-BOT-IGNORED");
      return;
    }

    const refId = `B2B-${Date.now().toString(36).toUpperCase()}`;
    try {
      const existing = JSON.parse(localStorage.getItem("sh-b2b-enquiries") || "[]");
      localStorage.setItem(
        "sh-b2b-enquiries",
        JSON.stringify([{ refId, ...values, createdAt: new Date().toISOString() }, ...existing])
      );
    } catch {
      // ignore storage errors
    }
    console.info("[Corporate B2B Quote Request]", { refId, ...values });
    toast.success("Quote request received", { description: `Reference ${refId}` });
    setSubmittedRef(refId);
    reset();
  };

  if (submittedRef) {
    return (
      <div className="rounded-card border border-brand-border bg-brand-ivory/60 p-8 text-center shadow-soft">
        <CheckCircle2 className="mx-auto h-10 w-10 text-brand-green" />
        <h3 className="mt-3 font-serif text-2xl font-semibold text-brand-text">
          Enquiry Received ({submittedRef})
        </h3>
        <p className="mt-2 text-sm text-brand-muted">
          Our corporate gifting team will share a curated proposal within 1 business day.
        </p>
        <Button variant="secondary" className="mt-5" onClick={() => setSubmittedRef(null)}>
          Submit Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft sm:p-8"
    >
      <h2 className="font-serif text-2xl font-semibold text-brand-text">
        Request a Bulk / Corporate Quote
      </h2>

      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="corp-website">Website</label>
        <input id="corp-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="corp-type" className="text-xs font-medium text-brand-text">
            Enquiry Type
          </label>
          <select
            id="corp-type"
            {...register("enquiryType")}
            className="flex h-10 w-full rounded-lg border border-brand-border bg-brand-surface px-3.5 text-sm text-brand-text"
          >
            {CORPORATE_TYPES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="corp-company" className="text-xs font-medium text-brand-text">
            Company / Organization
          </label>
          <Input id="corp-company" {...register("company")} placeholder="Organization name" />
          {errors.company && <p className="text-xs text-red-700">{errors.company.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="corp-contact" className="text-xs font-medium text-brand-text">
            Contact Name
          </label>
          <Input id="corp-contact" {...register("contactName")} placeholder="Your name" />
          {errors.contactName && (
            <p className="text-xs text-red-700">{errors.contactName.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="corp-email" className="text-xs font-medium text-brand-text">
            Work Email
          </label>
          <Input id="corp-email" type="email" {...register("email")} placeholder="you@company.com" />
          {errors.email && <p className="text-xs text-red-700">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="corp-phone" className="text-xs font-medium text-brand-text">
            Phone / WhatsApp
          </label>
          <Input id="corp-phone" {...register("phone")} placeholder="+91 98765 43210" />
          {errors.phone && <p className="text-xs text-red-700">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="corp-qty" className="text-xs font-medium text-brand-text">
            Estimated Quantity
          </label>
          <Input id="corp-qty" {...register("quantity")} placeholder="e.g. 50, 200, 500+" />
          {errors.quantity && <p className="text-xs text-red-700">{errors.quantity.message}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="corp-msg" className="text-xs font-medium text-brand-text">
          Requirements &amp; Timeline
        </label>
        <Textarea
          id="corp-msg"
          {...register("message")}
          placeholder="Tell us about your occasion, preferred tradition or universal theme, and delivery timeline..."
        />
        {errors.message && <p className="text-xs text-red-700">{errors.message.message}</p>}
      </div>

      <Button type="submit" variant="primary" size="lg">
        Submit Quote Request
      </Button>
    </form>
  );
}
