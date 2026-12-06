import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/button";

export interface FailureCardProps {
  errorMessage?: string;
  onRetry: () => void;
}

export function FailureCard({ errorMessage, onRetry }: FailureCardProps) {
  return (
    <div className="failure-card" role="alert">
      <div className="failure-header">
        <span className="failure-kicker">
          <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
          <span>CHECK FAILED</span>
        </span>
        <h2 className="failure-title">Could not complete check</h2>
        <p className="failure-desc">
          {errorMessage || "We ran into an issue checking this screenshot. Please try again."}
        </p>
      </div>

      <div className="failure-actions">
        <Button variant="outline" onClick={onRetry}>
          <RotateCcw size={16} aria-hidden="true" />
          <span>Try again</span>
        </Button>
      </div>

      <style jsx>{`
        .failure-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-left: 3px solid var(--color-danger-border);
          border-radius: var(--radius-md);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .failure-header {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .failure-kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--danger-title);
        }

        .failure-title {
          font-size: 1.08rem;
          font-weight: 650;
          color: var(--text-main);
          letter-spacing: -0.015em;
        }

        .failure-desc {
          font-size: 0.94rem;
          color: var(--text-muted);
          line-height: 1.5;
        }

        .failure-actions {
          display: flex;
          gap: 10px;
        }
      `}</style>
    </div>
  );
}
