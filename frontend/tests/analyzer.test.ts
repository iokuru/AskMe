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

  it("flags Mumbai Crime Branch digital arrest scams", () => {
    const res = analyzeMessageLocally(
      "MUMBAI CRIME BRANCH: A FedEx parcel linked to your Aadhaar has been seized with contraband. Stay on WhatsApp video call for digital arrest verification or transfer security deposit."
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("tax");
    expect(res.hotline).toBe("1930");
  });

  it("flags PhonePe UPI PIN cashback scams", () => {
    const res = analyzeMessageLocally(
      "Congratulations! You received Rs 4,500 cashback on PhonePe. Tap bit.ly/pp-reward9 and enter your 4-digit UPI PIN within 10 minutes to credit amount to your bank."
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("bank");
    expect(res.signals.length).toBeGreaterThanOrEqual(2);
    expect(res.hotline).toBe("1930");
  });

  it("flags BESCOM electricity shutoff threats", () => {
    const res = analyzeMessageLocally(
      "BESCOM ALERT: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill update failed. Call 98100XXXXX immediately to avoid meter shutoff."
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("utility");
    expect(res.hotline).toBe("1930");
  });

  it("flags HDFC KYC APK bank deactivation messages", () => {
    const res = analyzeMessageLocally(
      "HDFC BANK: Your PAN card KYC has expired and netbanking will be blocked today. Update details at hdfc-kyc-update.com or install KYC_Update.apk immediately."
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("bank");
    expect(res.hotline).toBe("1930");
  });

  it("flags India Post Rs 25 redelivery fee scams", () => {
    const res = analyzeMessageLocally(
      "India Post: Your parcel is on hold due to incomplete address and unpaid Rs 25 redelivery fee. Update address at bit.ly/indpost-pkg within 12 hours."
    );
    expect(res.severity).toBe("HIGH");
    expect(res.category).toBe("delivery");
    expect(res.hotline).toBe("1930");
  });

  it("never rates lookalike Indian bank domains as routine", () => {
    const res = analyzeMessageLocally("Urgent KYC update https://sbi-reward-redeem.in", "IN");
    expect(res.severity).not.toBe("LOW");
    expect(res.signals.length).toBeGreaterThanOrEqual(1);
  });
});
