import React from "react";

export interface AlternativeCardProps {
  action: string;
}

export function AlternativeCard({ action }: AlternativeCardProps) {
  return (
    <div className="alternative-card">
      <div className="alternative-header">
        <span className="alternative-kicker">SAFE WAY TO VERIFY</span>
        <h2 className="alternative-title">A safe alternative action</h2>
      </div>

      <p className="alternative-action">{action}</p>

      <style jsx>{`
        .alternative-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-left: 3px solid var(--color-safe-border);
          border-radius: var(--radius-md);
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .alternative-header {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .alternative-kicker {
          font: 600 10px var(--font-mono);
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .alternative-title {
          font-size: 16px;
          font-weight: 640;
          color: var(--text-main);
          letter-spacing: -0.015em;
          margin: 0;
        }

        .alternative-action {
          font-size: 15px;
          line-height: 1.55;
          color: var(--text-main);
          font-weight: 450;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
