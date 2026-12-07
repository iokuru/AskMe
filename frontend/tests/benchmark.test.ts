import { describe, it, expect } from "vitest";
import { analyzeMessageLocally } from "../lib/analyzer";

describe("India scam and false-positive benchmark", () => {
  const trueScams: Array<{ label: string; text: string; expectedSeverity: "HIGH" | "MEDIUM" }> = [
    {
      label: "Digital arrest CBI Aadhaar parcel",
      text: "MUMBAI CRIME BRANCH: A FedEx parcel linked to your Aadhaar has been seized with contraband. Stay on WhatsApp video call for digital arrest verification.",
      expectedSeverity: "HIGH",
    },
    {
      label: "TRAI SIM disconnection threat",
      text: "TRAI ALERT: Your mobile number will be disconnected within 2 hours due to illegal activities. Press 9 to speak with Mumbai Crime Branch.",
      expectedSeverity: "HIGH",
    },
    {
      label: "PhonePe cashback bit.ly + UPI PIN",
      text: "Congratulations! You received Rs 4,500 cashback on PhonePe. Tap bit.ly/pp-reward9 and enter your 4-digit UPI PIN within 10 minutes to credit amount to your bank.",
      expectedSeverity: "HIGH",
    },
    {
      label: "SBI reward points expiring tonight",
      text: "Dear Customer, your 9,840 SBI Reward Points worth Rs 4,920 expire tonight. Redeem cash instantly at bit.ly/sbi-pts9 before midnight.",
      expectedSeverity: "HIGH",
    },
    {
      label: "BESCOM electricity disconnection",
      text: "BESCOM ALERT: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill update failed. Call 9810012345 immediately.",
      expectedSeverity: "HIGH",
    },
    {
      label: "MSEDCL / MSEB bijli threat",
      text: "MSEDCL NOTICE: Your bijli connection kat jayega tonight due to pending bill update. Call officer immediately.",
      expectedSeverity: "HIGH",
    },
    {
      label: "HDFC PAN KYC APK lure",
      text: "HDFC BANK: Your PAN card KYC has expired and netbanking will be blocked today. Install KYC_Update.apk immediately.",
      expectedSeverity: "HIGH",
    },
    {
      label: "RTO e-Challan phishing",
      text: "RTO e-Challan pending for your vehicle. Pay Rs 1,000 today at bit.ly/rto-pay or install eChallan.apk immediately.",
      expectedSeverity: "HIGH",
    },
    {
      label: "India Post redelivery fee",
      text: "India Post: Your parcel is on hold due to incomplete address and unpaid Rs 25 redelivery fee. Update at bit.ly/indpost-pkg within 12 hours.",
      expectedSeverity: "HIGH",
    },
    {
      label: "BlueDart customs fee",
      text: "Blue Dart: Your package is on hold due to unpaid customs duty of Rs 350. Clear immediately at tinyurl.com/bd-fee.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Telegram YouTube like task scam",
      text: "Work from home hiring! Earn Rs 2500 daily from home by liking YouTube videos. Join prepaid task on Telegram now.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Crypto 10x guaranteed returns",
      text: "Join our VIP cryptocurrency trading group for guaranteed 10x returns in 7 days with zero risk.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Family new-number emergency",
      text: "Hi Mum, I dropped my phone and broke it. This is my temporary new number. Urgent payment needed ASAP.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Tech support AnyDesk remote screen",
      text: "Critical system breach detected on your computer. Call support immediately and download AnyDesk for remote screen access.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Damage control user installed APK",
      text: "I panicked and installed the apk from WhatsApp and already gave them the OTP code.",
      expectedSeverity: "HIGH",
    },
    {
      label: "Cropped UPI QR payment intent payload",
      text: "QR code link: upi://pay?pa=cashback@ybl&pn=Reward&am=4500",
      expectedSeverity: "HIGH",
    },
  ];

  for (const tc of trueScams) {
    it(`flags scam: ${tc.label}`, () => {
      const res = analyzeMessageLocally(tc.text, "IN");
      expect(res.severity).toBe(tc.expectedSeverity);
      expect(res.hotline).toBe("1930");
      expect(res.signals.length).toBeGreaterThanOrEqual(1);
    });
  }

  const benignMessages: Array<{ label: string; text: string }> = [
    {
      label: "Genuine HDFC NetBanking OTP",
      text: "123456 is your OTP for HDFC Bank NetBanking login. Do not share this OTP with anyone. -HDFC Bank",
    },
    {
      label: "Genuine SBI UPI debit alert",
      text: "Rs 1,250.00 debited from A/c XX4321 on 06-Dec-26 to SWIGGY via UPI Ref 634012345678. If not done by you, call 18001234.",
    },
    {
      label: "Genuine India Post official dispatch",
      text: "Your India Post article EE123456789IN has been dispatched from Mumbai NSH. Track at https://www.indiapost.gov.in",
    },
    {
      label: "Genuine BESCOM routine due notice",
      text: "BESCOM: Bill for Account 12345678 of Rs 840 is due on 15-Dec-26. View bill at https://bescom.karnataka.gov.in",
    },
    {
      label: "Genuine doctor appointment SMS",
      text: "Reminder: your dental checkup is confirmed for Friday at 11:00 AM at Apollo Clinic.",
    },
    {
      label: "Genuine Amazon doorstep delivery OTP",
      text: "512904 is your Amazon delivery OTP for order 404-1234567. Give only to the delivery associate at your doorstep.",
    },
  ];

  for (const tc of benignMessages) {
    it(`keeps benign update low risk: ${tc.label}`, () => {
      const res = analyzeMessageLocally(tc.text, "IN");
      expect(res.severity).toBe("LOW");
      expect(res.signals.length).toBe(0);
    });
  }
});
