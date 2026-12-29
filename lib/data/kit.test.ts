import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { generateKit, swapOptions } from "./kit";
import { validateItemSet } from "@/lib/rules/tradition";
import { TRADITIONS } from "@/lib/types/tradition";
import type { KitDurationDays, KitRecipient } from "@/lib/types/kit";

const GOALS = [
  "home-harmony",
  "wealth",
  "business",
  "peace",
  "love",
  "career",
  "spiritual-growth",
  "student-focus",
];
const DURATIONS: KitDurationDays[] = [7, 21, 30, 90, 365];
const RECIPIENTS: KitRecipient[] = ["myself", "home", "office", "gift"];

describe("Kit Builder property-based tests", () => {
  it("always produces 3-7 tradition-safe, in-budget items across random answers", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...GOALS),
        fc.constantFrom(...TRADITIONS),
        fc.integer({ min: 99900, max: 1200000 }),
        fc.constantFrom(...DURATIONS),
        fc.constantFrom(...RECIPIENTS),
        async (goal, tradition, budgetMaxPaise, durationDays, recipient) => {
          const kit = await generateKit({
            goal,
            tradition,
            budgetMaxPaise,
            durationDays,
            recipient,
            recipientName: "Test User",
          });

          expect(kit.items.length).toBeGreaterThanOrEqual(3);
          expect(kit.items.length).toBeLessThanOrEqual(7);
          expect(kit.totalPaise).toBeLessThanOrEqual(budgetMaxPaise);

          const check = validateItemSet([tradition, ...kit.items]);
          expect(check.valid).toBe(true);

          if (durationDays === 90 || durationDays === 365) {
            expect(kit.subscriptionUpsell).toBeDefined();
          } else {
            expect(kit.subscriptionUpsell).toBeUndefined();
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  it("swapOptions returns <= 5 tradition-safe and budget-safe alternatives", async () => {
    const kit = await generateKit({
      goal: "wealth",
      tradition: "VASTU",
      budgetMaxPaise: 450000,
      durationDays: 30,
      recipient: "office",
      recipientName: "Aarav",
    });

    const target = kit.items[0]!;
    const alts = await swapOptions(kit, target.productId);
    expect(alts.length).toBeLessThanOrEqual(5);

    const others = kit.items.filter((i) => i.productId !== target.productId);
    const baseTotal = others.reduce((s, i) => s + i.pricePaise, 0);

    for (const alt of alts) {
      expect(baseTotal + alt.pricePaise).toBeLessThanOrEqual(
        kit.answers.budgetMaxPaise
      );
      expect(
        validateItemSet([kit.answers.tradition, ...others, alt]).valid
      ).toBe(true);
    }
  });
});
