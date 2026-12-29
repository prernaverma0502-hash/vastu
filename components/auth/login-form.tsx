"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { sendDemoOtp, verifyDemoOtp } from "@/lib/auth";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);

  const [channel, setChannel] = React.useState<"email" | "phone">("email");
  const [identifier, setIdentifier] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [digits, setDigits] = React.useState<string[]>(["", "", "", "", "", ""]);
  const [resendIn, setResendIn] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const boxRefs = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const res = await sendDemoOtp(channel, identifier);
    if (!res.sent) {
      setError(res.message);
      return;
    }
    setOtpSent(true);
    setResendIn(30);
    toast.success(res.message);
    setTimeout(() => boxRefs.current[0]?.focus(), 50);
  };

  const handleDigitChange = (idx: number, rawVal: string) => {
    const clean = rawVal.replace(/\D/g, "");
    if (!clean) {
      const next = digits.slice();
      next[idx] = "";
      setDigits(next);
      return;
    }

    // Handle paste or multi-char
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      boxRefs.current[focusIdx]?.focus();
      return;
    }

    const next = digits.slice();
    next[idx] = clean;
    setDigits(next);
    if (idx < 5) {
      boxRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      boxRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const code = digits.join("");
      const res = await verifyDemoOtp(channel, identifier, code);
      if (!res.success || !res.user) {
        setError(res.message);
        return;
      }
      login(res.user);
      toast.success("Welcome back", { description: res.user.email });
      if (onSuccess) {
        onSuccess();
      } else {
        const nextPath = searchParams.get("next") || "/account";
        router.push(nextPath);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 rounded-lg border border-brand-gold/40 bg-brand-ivory/60 px-3.5 py-2.5 text-xs text-brand-text">
        <Sparkles className="h-4 w-4 shrink-0 text-brand-gold-dark" aria-hidden />
        <span>
          Demo mode: enter any valid email or phone, then use OTP{" "}
          <strong className="font-mono">123456</strong>.
        </span>
      </div>

      {!otpSent ? (
        <Tabs
          value={channel}
          onValueChange={(v) => {
            setChannel(v as "email" | "phone");
            setIdentifier("");
            setError(null);
          }}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
          </TabsList>

          <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
            <TabsContent value="email" className="mt-0 space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-medium text-brand-text">
                Email Address
              </label>
              <Input
                id="login-email"
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </TabsContent>

            <TabsContent value="phone" className="mt-0 space-y-1.5">
              <label htmlFor="login-phone" className="text-xs font-medium text-brand-text">
                Phone Number
              </label>
              <Input
                id="login-phone"
                type="tel"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+91 98765 43210"
                autoComplete="tel"
              />
            </TabsContent>

            {error && (
              <p role="alert" className="text-xs text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Send OTP
            </Button>
          </form>
        </Tabs>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="flex items-center justify-between text-xs text-brand-muted">
            <span>
              Code sent to <strong className="text-brand-text">{identifier}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setDigits(["", "", "", "", "", ""]);
                setError(null);
              }}
              className="text-brand-green hover:underline"
            >
              Change
            </button>
          </div>

          <div className="grid grid-cols-6 gap-2" aria-label="6-digit OTP">
            {digits.map((digit, idx) => (
              <Input
                key={idx}
                ref={(el) => {
                  boxRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                aria-label={`OTP digit ${idx + 1}`}
                className="h-12 text-center font-mono text-lg font-semibold"
              />
            ))}
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            {loading ? "Verifying…" : "Verify & Sign In"}
          </Button>

          <div className="text-center text-xs text-brand-muted">
            {resendIn > 0 ? (
              <span>Resend OTP in {resendIn}s</span>
            ) : (
              <button
                type="button"
                onClick={() => handleSendOtp()}
                className="font-medium text-brand-green hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div>
        </form>
      )}

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-brand-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-brand-surface px-2 text-brand-muted">or</span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        onClick={() => toast.info("Continue with Google is coming soon in backend integration.")}
      >
        Continue with Google
      </Button>
    </div>
  );
}
