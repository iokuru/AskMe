import { describe, it, expect } from "vitest";
import {
  extractRegistrableDomain,
  inspectLinkOrHandle,
  OFFICIAL_INDIA_DIRECTORY,
  parseRdapRegistrationResult,
  RECOVERY_SCENARIOS,
} from "../lib/india-data";
import { getHindiGuidance } from "../lib/hindi";
import {
  analyzePaymentReceiptSignals,
  inspectImageMetadataBytes,
} from "../lib/receipt-forensics";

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

    const tez = inspectLinkOrHandle("tez://upi/pay?pa=reward@okicici&am=2000");
    expect(tez.kind).toBe("upi");
    expect(tez.verdict).toBe("DANGER");
  });

  it("extracts links embedded in full SMS sentences and catches '@' or IP spoofs", () => {
    const embedded = inspectLinkOrHandle("Tap bit.ly/indpost-pkg within 12 hours");
    expect(embedded.kind).toBe("url");
    expect(embedded.verdict).toBe("DANGER");

    const atSpoof = inspectLinkOrHandle("https://www.sbi.co.in@evil-login.com/kyc");
    expect(atSpoof.kind).toBe("url");
    expect(atSpoof.verdict).toBe("DANGER");

    const rawIp = inspectLinkOrHandle("http://45.12.88.10/kyc");
    expect(rawIp.kind).toBe("url");
    expect(rawIp.verdict).toBe("DANGER");

    const punycode = inspectLinkOrHandle("https://xn--sbi-9ta.com/login");
    expect(punycode.kind).toBe("url");
    expect(punycode.verdict).toBe("DANGER");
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

  it("provides Hindi translations for bank and digital arrest categories", () => {
    const bankHi = getHindiGuidance("bank", "HIGH");
    expect(bankHi.severityLabel).toBe("गंभीर जोखिम");
    expect(bankHi.holdOff).toContain("UPI PIN");

    const arrestHi = getHindiGuidance("tax", "HIGH");
    expect(arrestHi.categoryLabel).toContain("डिजिटल अरेस्ट");
    expect(arrestHi.safeAlternative).toContain("1930");
  });
});

describe("receipt forensics and RDAP domain age helpers", () => {
  it("detects editing tool markers inside raw image metadata bytes", () => {
    const encoder = new TextEncoder();
    const editedBytes = encoder.encode("\x89PNG\r\n\x1a\ntEXtSoftware\0Adobe Photoshop 24.0 · Canva");
    expect(inspectImageMetadataBytes(editedBytes.buffer)).toEqual([
      "Adobe Photoshop",
      "Canva",
    ]);

    const cleanBytes = encoder.encode("\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01Android Screen");
    expect(inspectImageMetadataBytes(cleanBytes.buffer)).toEqual([]);
  });

  it("flags edited payment receipts as high risk and clean receipts as verify-in-bank", () => {
    const editedReceipt = analyzePaymentReceiptSignals(
      "Payment Successful Rs 4,500 Paid to Rahul UTR 412345678901 via PhonePe",
      ["Canva"]
    );
    expect(editedReceipt.isPaymentReceipt).toBe(true);
    expect(editedReceipt.verdict).toBe("DANGER");
    expect(editedReceipt.explanation).toContain("Canva");

    const cleanReceipt = analyzePaymentReceiptSignals(
      "Paid to Sharma Kirana ₹1,200 UPI Ref 328890112233 via Google Pay",
      []
    );
    expect(cleanReceipt.isPaymentReceipt).toBe(true);
    expect(cleanReceipt.verdict).toBe("CAUTION");

    const plainText = analyzePaymentReceiptSignals("See you at 5pm tomorrow.", []);
    expect(plainText.verdict).toBeNull();
  });

  it("normalizes Indian and multi-part domains and classifies RDAP age cleanly", () => {
    expect(extractRegistrableDomain("retail.onlinesbi.sbi")).toBe("onlinesbi.sbi");
    expect(extractRegistrableDomain("www.sbi.co.in")).toBe("sbi.co.in");
    expect(extractRegistrableDomain("https://hdfcbank.com/login")).toBe("hdfcbank.com");
    expect(extractRegistrableDomain("45.12.88.10")).toBeNull();

    const nowMs = Date.parse("2026-12-07T00:00:00Z");
    const freshDomain = parseRdapRegistrationResult(
      "sbi-kyc-help.in",
      {
        events: [{ eventAction: "registration", eventDate: "2026-11-25T10:00:00Z" }],
        entities: [
          {
            roles: ["registrar"],
            vcardArray: ["vcard", [["fn", {}, "text", "Example Registrar"]]],
          },
        ],
      },
      nowMs
    );
    expect(freshDomain.status).toBe("new");
    expect(freshDomain.ageDays).toBeLessThan(60);
    expect(freshDomain.registrar).toBe("Example Registrar");

    const establishedDomain = parseRdapRegistrationResult(
      "hdfcbank.com",
      {
        events: [{ eventAction: "registration", eventDate: "1998-06-12T04:00:00Z" }],
      },
      nowMs
    );
    expect(establishedDomain.status).toBe("established");
    expect(establishedDomain.registeredOn).toBe("1998-06-12");

    const unlistedDomain = parseRdapRegistrationResult("missing.in", { events: [] }, nowMs);
    expect(unlistedDomain.status).toBe("unlisted");
  });
});
