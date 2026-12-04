import { describe, it, expect } from "vitest";
import { analyzeMessageLocally } from "../lib/analyzer";

describe("client-side deterministic analyzer", () => {
  it("flags delivery redelivery fee scams as high risk", () => {
    const res = analyzeMessageLocally(
      "USPS: Your parcel is on hold due to an unpaid redelivery fee of $1.99. Pay at bit.ly/usps-99",
      "US"
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("delivery");
    expect(res.signals.length).toBeGreaterThanOrEqual(2);
    expect(res.hotline).toBe("1-877-382-4357");
  });

  it("flags bank suspension alerts with tailored banking guidance", () => {
    const res = analyzeMessageLocally(
      "ALERT: Your debit card has been suspended. Click chase-bank-verify.com to unlock immediately.",
      "UK"
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("bank");
    expect(res.hold_off).toContain("card");
    expect(res.hotline).toBe("0300 123 2040");
  });

  it("flags romance transfer demands cleanly", () => {
    const res = analyzeMessageLocally(
      "SWEETHEART I AM DETAINED AT AIRPORT IMMIGRATION! SEND $950 VIA WESTERN UNION PLEASE MY LOVE",
      "IN"
    );
    expect(res.severity).toBe("MEDIUM");
    expect(res.category).toBe("romance");
    expect(res.hotline).toBe("1930");
  });

  it("keeps standard messages low risk", () => {
    const res = analyzeMessageLocally(
      "Reminder: your dentist appointment is scheduled for Thursday at 10:30 AM.",
      "US"
    );
    expect(res.severity).toBe("LOW");
    expect(res.signals.length).toBe(0);
  });
});
