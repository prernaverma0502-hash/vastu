"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "rounded-card border border-brand-border bg-brand-bg text-brand-text shadow-soft-lg font-sans",
          title: "font-medium text-brand-text",
          description: "text-brand-muted text-xs",
          actionButton: "bg-brand-green text-brand-bg rounded-pill",
          cancelButton: "bg-brand-ivory text-brand-text rounded-pill",
        },
      }}
      {...props}
    />
  );
}
