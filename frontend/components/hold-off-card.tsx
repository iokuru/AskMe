import React from "react";

export interface HoldOffCardProps {
  advice: string;
  severity?: "HIGH" | "MEDIUM" | "LOW";
}

export function HoldOffCard({ advice, severity = "HIGH" }: HoldOffCardProps) {
  const accent =
    severity === "LOW"
      ? "var(--color-safe-border)"
      : severity === "MEDIUM"
      ? "var(--color-accent-border)"
      : "var(--color-danger-border)";

  return (
    <div className="hold-card" style={{ borderLeftColor: accent }}>
      <div className="hold-header">
        <span className="hold-kicker">IMMEDIATE STEP</span>
        <h2 className="hold-title">Hold off on this right now</h2>
      </div>

      <p className="hold-advice">{advice}</p>

      <style jsx>{`
        .hold-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-left-width: 3px;
          border-radius: var(--radius-md);
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .hold-header {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .hold-kicker {
          font: 600 10px var(--font-mono);
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .hold-title {
          font-size: 16px;
          font-weight: 640;
          color: var(--text-main);
          letter-spacing: -0.015em;
          margin: 0;
        }

        .hold-advice {
          font-size: 15px;
          line-height: 1.55;
          color: var(--text-main);
          font-weight: 500;
          white-space: pre-line;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
