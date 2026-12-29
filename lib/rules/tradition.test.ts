import { describe, expect, it } from "vitest";
import { isTraditionCompatible, validateItemSet } from "./tradition";
import { TRADITIONS } from "@/lib/types/tradition";

describe("isTraditionCompatible", () => {
  it("allows every tradition with itself", () => {
    for (const tradition of TRADITIONS) {
      expect(isTraditionCompatible(tradition, tradition)).toBe(true);
    }
  });

  it("allows UNIVERSAL with every tradition in both orders", () => {
    for (const tradition of TRADITIONS) {
      expect(isTraditionCompatible("UNIVERSAL", tradition)).toBe(true);
      expect(isTraditionCompatible(tradition, "UNIVERSAL")).toBe(true);
    }
  });

  it("allows VASTU + HINDU in both orders", () => {
    expect(isTraditionCompatible("VASTU", "HINDU")).toBe(true);
    expect(isTraditionCompatible("HINDU", "VASTU")).toBe(true);
  });

  it("allows FENG_SHUI + CHINESE in both orders", () => {
    expect(isTraditionCompatible("FENG_SHUI", "CHINESE")).toBe(true);
    expect(isTraditionCompatible("CHINESE", "FENG_SHUI")).toBe(true);
  });

  it("blocks VASTU + FENG_SHUI", () => {
    expect(isTraditionCompatible("VASTU", "FENG_SHUI")).toBe(false);
    expect(isTraditionCompatible("FENG_SHUI", "VASTU")).toBe(false);
  });

  it("blocks VASTU + non-HINDU sacred traditions", () => {
    expect(isTraditionCompatible("VASTU", "ISLAMIC")).toBe(false);
    expect(isTraditionCompatible("VASTU", "BUDDHIST")).toBe(false);
    expect(isTraditionCompatible("VASTU", "CHINESE")).toBe(false);
    expect(isTraditionCompatible("VASTU", "JAIN")).toBe(false);
    expect(isTraditionCompatible("VASTU", "SIKH")).toBe(false);
  });

  it("blocks FENG_SHUI + non-CHINESE sacred traditions", () => {
    expect(isTraditionCompatible("FENG_SHUI", "HINDU")).toBe(false);
    expect(isTraditionCompatible("FENG_SHUI", "CHRISTIAN")).toBe(false);
    expect(isTraditionCompatible("FENG_SHUI", "JEWISH")).toBe(false);
    expect(isTraditionCompatible("FENG_SHUI", "GLOBAL_CULTURAL")).toBe(false);
  });

  it("blocks mixing distinct sacred traditions", () => {
    expect(isTraditionCompatible("HINDU", "ISLAMIC")).toBe(false);
    expect(isTraditionCompatible("HINDU", "BUDDHIST")).toBe(false);
    expect(isTraditionCompatible("HINDU", "JAIN")).toBe(false);
    expect(isTraditionCompatible("HINDU", "SIKH")).toBe(false);
    expect(isTraditionCompatible("ISLAMIC", "CHRISTIAN")).toBe(false);
    expect(isTraditionCompatible("CHRISTIAN", "JEWISH")).toBe(false);
    expect(isTraditionCompatible("BUDDHIST", "CHINESE")).toBe(false);
    expect(isTraditionCompatible("GLOBAL_CULTURAL", "HINDU")).toBe(false);
  });
});

describe("validateItemSet", () => {
  it("accepts an empty set", () => {
    expect(validateItemSet([])).toEqual({ valid: true, sacredTraditions: [] });
  });

  it("accepts UNIVERSAL-only items", () => {
    const res = validateItemSet(["UNIVERSAL", "UNIVERSAL", { tradition: "UNIVERSAL" }]);
    expect(res.valid).toBe(true);
    expect(res.sacredTraditions).toEqual([]);
  });

  it("accepts a single sacred tradition with multiple items", () => {
    const res = validateItemSet([
      { tradition: "ISLAMIC" },
      { tradition: "ISLAMIC" },
    ]);
    expect(res.valid).toBe(true);
    expect(res.sacredTraditions).toEqual(["ISLAMIC"]);
  });

  it("accepts a single sacred tradition combined with UNIVERSAL items", () => {
    const res = validateItemSet(["BUDDHIST", "UNIVERSAL", "BUDDHIST", "UNIVERSAL"]);
    expect(res.valid).toBe(true);
    expect(res.sacredTraditions).toEqual(["BUDDHIST"]);
  });

  it("accepts VASTU + HINDU + UNIVERSAL", () => {
    const res = validateItemSet([
      { tradition: "VASTU" },
      { tradition: "HINDU" },
      { tradition: "UNIVERSAL" },
    ]);
    expect(res.valid).toBe(true);
    expect(res.sacredTraditions).toEqual(["VASTU", "HINDU"]);
  });

  it("accepts FENG_SHUI + CHINESE + UNIVERSAL", () => {
    const res = validateItemSet(["FENG_SHUI", "CHINESE", "UNIVERSAL"]);
    expect(res.valid).toBe(true);
    expect(res.sacredTraditions).toEqual(["FENG_SHUI", "CHINESE"]);
  });

  it("accepts GLOBAL_CULTURAL + UNIVERSAL", () => {
    const res = validateItemSet(["GLOBAL_CULTURAL", "UNIVERSAL"]);
    expect(res.valid).toBe(true);
  });

  it("rejects HINDU + ISLAMIC", () => {
    const res = validateItemSet(["HINDU", "ISLAMIC"]);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("HINDU");
    expect(res.error).toContain("ISLAMIC");
  });

  it("rejects VASTU + FENG_SHUI even with UNIVERSAL", () => {
    const res = validateItemSet(["VASTU", "UNIVERSAL", "FENG_SHUI"]);
    expect(res.valid).toBe(false);
  });

  it("rejects VASTU + HINDU + JAIN (3 non-universal traditions)", () => {
    const res = validateItemSet(["VASTU", "HINDU", "JAIN"]);
    expect(res.valid).toBe(false);
    expect(res.sacredTraditions).toHaveLength(3);
  });

  it("rejects FENG_SHUI + CHINESE + BUDDHIST", () => {
    const res = validateItemSet(["FENG_SHUI", "CHINESE", "BUDDHIST"]);
    expect(res.valid).toBe(false);
  });

  it("rejects GLOBAL_CULTURAL + CHRISTIAN", () => {
    const res = validateItemSet(["GLOBAL_CULTURAL", "CHRISTIAN"]);
    expect(res.valid).toBe(false);
  });

  it("rejects SIKH + HINDU", () => {
    const res = validateItemSet([{ tradition: "SIKH" }, { tradition: "HINDU" }]);
    expect(res.valid).toBe(false);
  });

  it("rejects JEWISH + CHRISTIAN + UNIVERSAL", () => {
    const res = validateItemSet(["JEWISH", "CHRISTIAN", "UNIVERSAL"]);
    expect(res.valid).toBe(false);
  });

  it("rejects CHINESE + HINDU", () => {
    const res = validateItemSet(["CHINESE", "HINDU"]);
    expect(res.valid).toBe(false);
  });

  it("rejects JAIN + BUDDHIST", () => {
    const res = validateItemSet([{ tradition: "JAIN" }, { tradition: "BUDDHIST" }]);
    expect(res.valid).toBe(false);
  });

  it("rejects VASTU + CHINESE", () => {
    const res = validateItemSet(["VASTU", "CHINESE"]);
    expect(res.valid).toBe(false);
  });

  it("rejects FENG_SHUI + VASTU + HINDU", () => {
    const res = validateItemSet(["FENG_SHUI", "VASTU", "HINDU"]);
    expect(res.valid).toBe(false);
  });
});
