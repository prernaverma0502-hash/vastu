"use client";

import * as React from "react";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CookiePrefs {
  necessary: boolean;
  analytics: boolean;
  personalization: boolean;
  decidedAt: string;
}

const STORAGE_KEY = "sh-cookie-consent";

export function CookieBanner() {
  const [visible, setVisible] = React.useState(false);
  const [customizeOpen, setCustomizeOpen] = React.useState(false);
  const [analytics, setAnalytics] = React.useState(true);
  const [personalization, setPersonalization] = React.useState(true);

  React.useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (!existing) {
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, []);

  const savePrefs = (prefs: Omit<CookiePrefs, "necessary" | "decidedAt">) => {
    const payload: CookiePrefs = {
      necessary: true,
      ...prefs,
      decidedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    setVisible(false);
    setCustomizeOpen(false);
  };

  if (!visible) return null;

  return (
    <>
      <div
        role="region"
        aria-label="Cookie consent"
        className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-4xl rounded-card border border-brand-border bg-brand-bg p-4 shadow-soft-lg sm:p-5 lg:bottom-4"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold-dark" aria-hidden />
            <p className="text-xs leading-relaxed text-brand-muted sm:text-sm">
              We use essential cookies for currency and bag persistence, plus optional cookies to
              improve your experience.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCustomizeOpen(true)}
            >
              Customise
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => savePrefs({ analytics: false, personalization: false })}
            >
              Reject
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => savePrefs({ analytics: true, personalization: true })}
            >
              Accept
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={customizeOpen} onOpenChange={setCustomizeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cookie Preferences</DialogTitle>
            <DialogDescription>
              Choose which optional storage preferences you would like to allow.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-sm">
            <label className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-ivory/40 p-3">
              <div>
                <p className="font-medium text-brand-text">Strictly Necessary</p>
                <p className="text-xs text-brand-muted">Bag, currency, and session state.</p>
              </div>
              <Checkbox checked disabled />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-brand-border bg-brand-surface p-3">
              <div>
                <p className="font-medium text-brand-text">Analytics</p>
                <p className="text-xs text-brand-muted">Helps us improve product discovery.</p>
              </div>
              <Checkbox
                checked={analytics}
                onCheckedChange={(v) => setAnalytics(v === true)}
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-brand-border bg-brand-surface p-3">
              <div>
                <p className="font-medium text-brand-text">Personalization</p>
                <p className="text-xs text-brand-muted">Remembers recently viewed items.</p>
              </div>
              <Checkbox
                checked={personalization}
                onCheckedChange={(v) => setPersonalization(v === true)}
              />
            </label>
          </div>

          <DialogFooter>
            <Button
              variant="primary"
              onClick={() => savePrefs({ analytics, personalization })}
            >
              Save Preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
