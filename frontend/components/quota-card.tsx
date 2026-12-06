import React from "react";
import { Clock } from "lucide-react";
import { HotlineButton } from "@/components/hotline-button";

export interface QuotaCardProps {
  country: string;
}

export function QuotaCard({ country }: QuotaCardProps) {
  return (
    <div className="quota-card" role="status">
      <div className="quota-header">
        <span className="quota-kicker">
          <Clock size={15} strokeWidth={2} aria-hidden="true" />
          <span>DAILY LIMIT</span>
        </span>
        <h2 className="quota-title">Daily check limit reached</h2>
        <p className="quota-desc">
          To keep AskMe free for everyone, checks are limited each day. Daily checks reset tomorrow morning.
        </p>
      </div>

      <div className="quota-reassurance">
        <p className="quota-reassurance-text">
          If you are worried about a message or call right now, official cyber fraud help is available by phone.
        </p>

        <HotlineButton country={country} />
      </div>

      <style jsx>{`
        .quota-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-left: 3px solid var(--color-accent-border);
          border-radius: var(--radius-md);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .quota-header {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .quota-kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--warning-title);
        }

        .quota-title {
          font-size: 1.12rem;
          font-weight: 650;
          color: var(--text-main);
          letter-spacing: -0.015em;
        }

        .quota-desc {
          font-size: 0.94rem;
          color: var(--text-muted);
          line-height: 1.5;
        }

        .quota-reassurance {
          border-top: 1px solid var(--border-light);
          padding-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .quota-reassurance-text {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
