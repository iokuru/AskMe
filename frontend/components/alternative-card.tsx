import React from "react";

export interface AlternativeCardProps {
  action: string;
  title?: string;
}

export function AlternativeCard({ action, title = "A safe alternative action" }: AlternativeCardProps) {
  return (
    <div className="alternative-card">
      <h2 className="alternative-title">
        <span className="alternative-dot" aria-hidden="true" />
        <span>{title}</span>
      </h2>
      <p className="alternative-action">{action}</p>

      <style jsx>{`
        .alternative-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          box-shadow: var(--shadow-card);
        }

        .alternative-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 640;
          color: var(--text-main);
          letter-spacing: -0.015em;
          margin: 0;
        }

        .alternative-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex: none;
          background: var(--color-safe-border);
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
