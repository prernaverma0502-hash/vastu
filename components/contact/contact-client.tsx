"use client";

import * as React from "react";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import type { SiteSettings } from "@/lib/types/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function ContactClient({ settings }: { settings: SiteSettings }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    toast.success("Message sent (demo)", {
      description: "We will reply within 24 business hours.",
    });
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft lg:col-span-7"
      >
        <h2 className="font-serif text-2xl font-semibold text-brand-text">Send a Note</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="cnt-name" className="text-xs font-medium text-brand-text">
              Name
            </label>
            <Input
              id="cnt-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cnt-email" className="text-xs font-medium text-brand-text">
              Email
            </label>
            <Input
              id="cnt-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label htmlFor="cnt-msg" className="text-xs font-medium text-brand-text">
            Message
          </label>
          <Textarea
            id="cnt-msg"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we assist you?"
          />
        </div>
        <Button type="submit" variant="primary" size="lg">
          Send Message
        </Button>
      </form>

      <aside className="space-y-4 lg:col-span-5">
        <div className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-6 text-sm shadow-soft">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 text-brand-green" />
            <div>
              <p className="font-medium text-brand-text">Email</p>
              <p className="text-brand-muted">{settings.supportEmail}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 text-brand-green" />
            <div>
              <p className="font-medium text-brand-text">Support Hours</p>
              <p className="text-brand-muted">Mon – Sat, 9:30 AM – 6:30 PM IST</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-brand-green" />
            <div>
              <p className="font-medium text-brand-text">Studio</p>
              <p className="text-brand-muted">Indiranagar, Bengaluru, India</p>
            </div>
          </div>
          <Button asChild variant="secondary" className="mt-2 w-full">
            <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </Button>
        </div>

        <div className="flex h-44 items-center justify-center rounded-card border border-brand-border bg-brand-ivory/60 text-xs text-brand-muted">
          Map Embed Placeholder · Bengaluru Studio
        </div>
      </aside>
    </div>
  );
}
