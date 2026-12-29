"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Coins,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Sparkles,
  Sun,
  TrendingUp,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { generateKit } from "@/lib/data/kit";
import { useKitStore } from "@/lib/stores/kit-store";
import { useCurrencyStore } from "@/lib/stores/currency-store";
import { formatMoney } from "@/lib/utils/money";
import { trackEvent } from "@/lib/analytics";
import { TRADITIONS, TRADITION_META, type Tradition } from "@/lib/types/tradition";
import type { KitDurationDays, KitRecipient } from "@/lib/types/kit";
import { RadioCard } from "@/components/ui/radio-card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LotusGenerating } from "@/components/kit-builder/lotus-generating";

const GOAL_OPTIONS = [
  { id: "home-harmony", label: "Home Harmony", desc: "Balanced entrance & peaceful living", icon: Home },
  { id: "wealth", label: "Wealth & Prosperity", desc: "Grounded abundance & clarity", icon: Coins },
  { id: "business", label: "Business Growth", desc: "Welcoming workspace & focus", icon: Briefcase },
  { id: "peace", label: "Peace & Calm", desc: "Restful evenings & mindfulness", icon: Sparkles },
  { id: "love", label: "Love & Family", desc: "Warmth and shared harmony", icon: Heart },
  { id: "career", label: "Career & Confidence", desc: "Steady focus and daily intention", icon: TrendingUp },
  { id: "student-focus", label: "Student Focus", desc: "Calm study desk essentials", icon: GraduationCap },
  { id: "spiritual-growth", label: "Spiritual Growth", desc: "Prayer & deeper reflection", icon: Sun },
];

const TRADITION_OPTIONS: Tradition[] = [
  "VASTU",
  "HINDU",
  "ISLAMIC",
  "JAIN",
  "SIKH",
  "BUDDHIST",
  "CHRISTIAN",
  "JEWISH",
  "FENG_SHUI",
  "UNIVERSAL",
];

const BUDGET_PRESETS = [
  { label: "Essential", paise: 99900, desc: "₹599 – ₹999" },
  { label: "Balanced", paise: 299900, desc: "₹1,499 – ₹2,999" },
  { label: "Complete", paise: 999900, desc: "₹3,999 – ₹9,999" },
];

const DURATIONS: Array<{ days: KitDurationDays; label: string; note: string }> = [
  { days: 7, label: "7 Days", note: "Quick reset" },
  { days: 21, label: "21 Days", note: "Habit builder + journal" },
  { days: 30, label: "30 Days", note: "Full monthly practice" },
  { days: 90, label: "90 Days", note: "Seasonal transformation" },
  { days: 365, label: "365 Days", note: "Year-round journey" },
];

const RECIPIENTS: Array<{ id: KitRecipient; label: string; desc: string; icon: typeof User }> = [
  { id: "myself", label: "Myself", desc: "Personal daily ritual", icon: User },
  { id: "home", label: "My Home", desc: "Living room or entrance", icon: Home },
  { id: "office", label: "My Office", desc: "Work desk or reception", icon: Briefcase },
  { id: "gift", label: "A Loved One (Gift)", desc: "Personalized gift booklet", icon: Gift },
];

export function KitWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const currency = useCurrencyStore((s) => s.currency);

  const { step, answers, setStep, updateAnswers, saveGeneratedKit } = useKitStore();
  const [mounted, setMounted] = React.useState(false);
  const [generating, setGenerating] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Deep-link support: ?goal=wealth&tradition=vastu
  React.useEffect(() => {
    const g = searchParams.get("goal");
    const t = searchParams.get("tradition")?.toUpperCase();
    const patch: Partial<typeof answers> = {};
    if (g && GOAL_OPTIONS.some((opt) => opt.id === g)) {
      patch.goal = g;
    }
    if (t && TRADITIONS.includes(t as Tradition)) {
      patch.tradition = t as Tradition;
    }
    if (Object.keys(patch).length > 0) {
      updateAnswers(patch);
    }
  }, [searchParams, updateAnswers]);

  const currentStep = mounted ? step : 1;

  const handleGenerate = async () => {
    setGenerating(true);
    const start = Date.now();
    const kit = await generateKit(answers);
    saveGeneratedKit(kit);
    trackEvent("kit_generated", {
      kitId: kit.id,
      goal: answers.goal,
      tradition: answers.tradition,
      totalPaise: kit.totalPaise,
    });

    const elapsed = Date.now() - start;
    const minDelay = prefersReduced ? 300 : 2100;
    if (elapsed < minDelay) {
      await new Promise((resolve) => setTimeout(resolve, minDelay - elapsed));
    }
    router.push(`/kit-builder/result/${kit.id}`);
  };

  const handleNext = () => {
    if (currentStep < 5) {
      trackEvent("kit_step", { step: currentStep });
      setStep(currentStep + 1);
    } else {
      void handleGenerate();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setStep(currentStep - 1);
  };

  if (generating) {
    return <LotusGenerating />;
  }

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "BUTTON") {
          e.preventDefault();
          handleNext();
        }
      }}
      className="mx-auto max-w-3xl rounded-card border border-brand-border bg-brand-surface p-6 shadow-soft-lg sm:p-10"
    >
      {/* Top Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-dark">
            Build Your Personal Kit
          </p>
          <p className="mt-0.5 text-sm text-brand-muted">Step {currentStep} of 5</p>
        </div>

        <div className="flex items-center gap-2" aria-label={`Step ${currentStep} of 5`}>
          {[1, 2, 3, 4, 5].map((dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => setStep(dot)}
              aria-label={`Go to step ${dot}`}
              aria-current={dot === currentStep ? "step" : undefined}
              className="flex h-6 min-w-6 items-center justify-center px-0.5"
            >
              <span
                aria-hidden
                className={cn(
                  "h-2.5 rounded-pill transition-all",
                  dot === currentStep
                    ? "w-8 bg-brand-green"
                    : dot < currentStep
                      ? "w-2.5 bg-brand-gold"
                      : "w-2.5 bg-brand-border"
                )}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Step Body */}
      <div className="py-7 pb-20 sm:pb-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {currentStep === 1 && (
              <>
                <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                  1. What is your primary goal?
                </h2>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Goal">
                  {GOAL_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <RadioCard
                        key={opt.id}
                        selected={answers.goal === opt.id}
                        onClick={() => updateAnswers({ goal: opt.id })}
                        icon={<Icon className="h-5 w-5" />}
                        title={opt.label}
                        description={opt.desc}
                      />
                    );
                  })}
                </div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                    2. Choose your preferred tradition
                  </h2>
                  <p className="mt-1 text-sm text-brand-muted">
                    We never mix sacred traditions. Universal wellness items pair cleanly with any
                    choice.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tradition">
                  {TRADITION_OPTIONS.map((t) => {
                    const meta = TRADITION_META[t];
                    return (
                      <RadioCard
                        key={t}
                        selected={answers.tradition === t}
                        onClick={() => updateAnswers({ tradition: t })}
                        icon={<span aria-hidden>{meta.symbol}</span>}
                        title={t === "UNIVERSAL" ? "Secular / No Preference" : meta.label}
                      />
                    );
                  })}
                </div>
              </>
            )}

            {currentStep === 3 && (
              <>
                <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                  3. Select your kit budget
                </h2>
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Budget preset">
                  {BUDGET_PRESETS.map((preset) => (
                    <RadioCard
                      key={preset.label}
                      selected={answers.budgetMaxPaise === preset.paise}
                      onClick={() => updateAnswers({ budgetMaxPaise: preset.paise })}
                      title={preset.label}
                      description={preset.desc}
                    />
                  ))}
                </div>

                <div className="space-y-3 rounded-card border border-brand-border bg-brand-ivory/40 p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-brand-text">Custom Maximum Budget</span>
                    <span className="font-semibold tabular-nums text-brand-green">
                      {formatMoney(answers.budgetMaxPaise, currency)}
                    </span>
                  </div>
                  <Slider
                    min={99900}
                    max={1200000}
                    step={25000}
                    value={[answers.budgetMaxPaise]}
                    onValueChange={(vals) =>
                      updateAnswers({ budgetMaxPaise: vals[0] ?? 299900 })
                    }
                    aria-label="Custom kit budget"
                  />
                </div>
              </>
            )}

            {currentStep === 4 && (
              <>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                    4. Choose your plan duration
                  </h2>
                  <p className="mt-1 text-sm text-brand-muted">
                    Your personalized booklet includes daily intentions matched to this timeframe.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Duration">
                  {DURATIONS.map((d) => (
                    <RadioCard
                      key={d.days}
                      selected={answers.durationDays === d.days}
                      onClick={() => updateAnswers({ durationDays: d.days })}
                      title={d.label}
                      description={d.note}
                    />
                  ))}
                </div>
              </>
            )}

            {currentStep === 5 && (
              <>
                <h2 className="font-serif text-2xl font-semibold text-brand-text sm:text-3xl">
                  5. Who or where is this kit for?
                </h2>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Recipient">
                  {RECIPIENTS.map((rec) => {
                    const Icon = rec.icon;
                    return (
                      <RadioCard
                        key={rec.id}
                        selected={answers.recipient === rec.id}
                        onClick={() => updateAnswers({ recipient: rec.id })}
                        icon={<Icon className="h-5 w-5" />}
                        title={rec.label}
                        description={rec.desc}
                      />
                    );
                  })}
                </div>

                <div className="space-y-1.5 pt-2">
                  <label htmlFor="kit-recipient-name" className="text-xs font-medium text-brand-text">
                    Name for Personalized Booklet (optional)
                  </label>
                  <Input
                    id="kit-recipient-name"
                    value={answers.recipientName}
                    onChange={(e) => updateAnswers({ recipientName: e.target.value })}
                    placeholder="e.g. Aarav & Meera"
                  />
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Nav (sticky on mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-brand-border bg-brand-bg/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:static sm:border-t sm:bg-transparent sm:px-0 sm:py-0 sm:pt-5">
        <Button
          variant="secondary"
          onClick={handleBack}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Button variant="primary" size="lg" onClick={handleNext}>
          {currentStep === 5 ? "Generate My Kit" : "Next"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
