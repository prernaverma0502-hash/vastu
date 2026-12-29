"use client";

import * as React from "react";
import { toast } from "sonner";
import { SectionHeading } from "@/components/common/section-heading";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function AccountSupportClient() {
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please enter a subject and message.");
      return;
    }
    toast.success("Support enquiry received (demo)", {
      description: "Our care team responds within 24 business hours.",
    });
    setSubject("");
    setMessage("");
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Care Team"
        title="Help & Support"
        subtitle="Questions about your order, Vastu placement, or international shipping."
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft"
      >
        <h2 className="font-serif text-2xl font-semibold text-brand-text">Send a Message</h2>
        <div className="space-y-1">
          <label htmlFor="sup-subj" className="text-xs font-medium text-brand-text">
            Subject or Order Number
          </label>
          <Input
            id="sup-subj"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Question about SH-2026-12345"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="sup-msg" className="text-xs font-medium text-brand-text">
            Message
          </label>
          <Textarea
            id="sup-msg"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
          />
        </div>
        <Button type="submit" variant="primary">
          Submit Enquiry
        </Button>
      </form>

      <div className="rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft">
        <h2 className="mb-3 font-serif text-2xl font-semibold text-brand-text">
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible>
          <AccordionItem value="q1">
            <AccordionTrigger>How long does delivery take?</AccordionTrigger>
            <AccordionContent>
              India orders arrive in 3–5 business days (1–2 days with Express). International
              orders typically arrive in 6–10 business days via DHL/Aramex.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="q2">
            <AccordionTrigger>What is your return policy?</AccordionTrigger>
            <AccordionContent>
              Unused physical items in original packaging may be returned within 7 days of delivery.
              Digital downloads are non-refundable once accessed.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
