import { describe, it, expect } from "vitest";
import {
  inspectLinkOrHandle,
  OFFICIAL_INDIA_DIRECTORY,
  RECOVERY_SCENARIOS,
} from "../lib/india-data";

describe("india link and UPI inspector", () => {
  it("flags .apk installer links as dangerous", () => {
    const res = inspectLinkOrHandle("https://example.in/KYC_Update.apk");
    expect(res.kind).toBe("apk");
    expect(res.verdict).toBe("DANGER");
  });

  it("flags shortened URLs such as bit.ly", () => {
    const res = inspectLinkOrHandle("bit.ly/indpost-pkg");
    expect(res.kind).toBe("url");
    expect(res.verdict).toBe("DANGER");
  });

  it("marks official Indian portals as safe", () => {
    const res = inspectLinkOrHandle("https://www.sbi.co.in/web/personal-banking");
    expect(res.kind).toBe("url");
    expect(res.verdict).toBe("SAFE");
  });

  it("flags lookalike bank domains cleanly", () => {
    const res = inspectLinkOrHandle("sbi-reward-redeem.in");
    expect(res.kind).toBe("url");
    expect(res.verdict).toBe("DANGER");
  });

  it("identifies upi://pay intents as money-out requests", () => {
    const res = inspectLinkOrHandle("upi://pay?pa=cashback@ybl&am=4500");
    expect(res.kind).toBe("upi");
    expect(res.verdict).toBe("DANGER");
  });

  it("distinguishes 1930 official helpline from personal 10-digit numbers", () => {
    const official = inspectLinkOrHandle("1930");
    expect(official.kind).toBe("phone");
    expect(official.verdict).toBe("SAFE");

    const personalMobile = inspectLinkOrHandle("+91 98100 12345");
    expect(personalMobile.kind).toBe("phone");
    expect(personalMobile.verdict).toBe("DANGER");
  });

  it("includes core official India directory and recovery data", () => {
    expect(OFFICIAL_INDIA_DIRECTORY.some((entry) => entry.phone === "1930")).toBe(true);
    expect(OFFICIAL_INDIA_DIRECTORY.some((entry) => entry.domain === "sancharsaathi.gov.in")).toBe(true);
    expect(RECOVERY_SCENARIOS.length).toBeGreaterThanOrEqual(5);
  });
});
