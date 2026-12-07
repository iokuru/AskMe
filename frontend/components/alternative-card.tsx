import React from "react";

export interface AlternativeCardProps {
  action: string;
  title?: string;
}

export function AlternativeCard({ action, title = "A safe alternative action" }: AlternativeCardProps) {
  return (
    <div className="alternative-card">
      <h2 className="alternative-title">{title}</h2>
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
