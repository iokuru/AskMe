"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

export interface Scenario {
  id: string;
  category: string;
  title: string;
  message: string;
}

export const sampleScenarios: Scenario[] = [
  {
    id: "digital-arrest",
    category: "Digital arrest",
    title: "Mumbai Crime Branch / Courier Seizure",
    message:
      "MUMBAI CRIME BRANCH: A FedEx parcel linked to your Aadhaar has been seized with contraband. Stay on WhatsApp video call for digital arrest verification or transfer security deposit.",
  },
  {
    id: "upi-cashback",
    category: "UPI / Banking",
    title: "PhonePe Cashback Link",
    message:
      "Congratulations! You received Rs 4,500 cashback on PhonePe. Tap bit.ly/pp-reward9 and enter your 4-digit UPI PIN within 10 minutes to credit amount to your bank.",
  },
  {
    id: "electricity-cut",
    category: "Electricity bill",
    title: "BESCOM Power Disconnection Tonight",
    message:
      "BESCOM ALERT: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill update failed. Call 98100XXXXX immediately to avoid meter shutoff.",
  },
  {
    id: "kyc-block",
    category: "KYC / Bank",
    title: "HDFC PAN KYC Deactivation",
    message:
      "HDFC BANK: Your PAN card KYC has expired and netbanking will be blocked today. Update details at hdfc-kyc-update.com or install KYC_Update.apk immediately.",
  },
  {
    id: "package-fee",
    category: "Parcel delivery",
    title: "India Post Unpaid Redelivery Fee",
    message:
      "India Post: Your parcel is on hold due to incomplete address and unpaid Rs 25 redelivery fee. Update address at bit.ly/indpost-pkg within 12 hours.",
  },
];

interface PracticeScenariosProps {
  onSelectScenario: (message: string) => void;
}

export function PracticeScenarios({ onSelectScenario }: PracticeScenariosProps) {
  return (
    <div className="scenarios-list">
      {sampleScenarios.map((s) => (
        <button
          key={s.id}
          type="button"
          className="scenario-row"
          onClick={() => onSelectScenario(s.message)}
        >
          <div className="scenario-meta">
            <span className="scenario-cat">{s.category}</span>
            <strong className="scenario-name">{s.title}</strong>
            <p className="scenario-preview">{s.message}</p>
          </div>
          <span className="scenario-go" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        </button>
      ))}

      <style jsx>{`
        .scenarios-list {
          display: flex;
          flex-direction: column;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          overflow: hidden;
          background: var(--bg-page);
        }

        .scenario-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px 16px;
          border: 0;
          border-bottom: 1px solid var(--border-light);
          background: var(--gallery-card);
          text-align: left;
          cursor: pointer;
          transition: background 140ms ease;
        }

        .scenario-row:last-child {
          border-bottom: 0;
        }

        .scenario-row:hover {
          background: var(--bg-muted);
        }

        .scenario-meta {
          display: grid;
          gap: 4px;
          min-width: 0;
        }

        .scenario-cat {
          font: 600 10px var(--font-mono);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-primary);
        }

        .scenario-name {
          font-size: 14px;
          font-weight: 620;
          color: var(--text-main);
        }

        .scenario-preview {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.45;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .scenario-go {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          flex: none;
          border: 1px solid var(--border-light);
          border-radius: 6px;
          color: var(--text-muted);
          background: var(--work-card);
        }

        .scenario-row:hover .scenario-go {
          color: var(--color-primary);
          border-color: var(--color-primary);
        }
      `}</style>
    </div>
  );
}
