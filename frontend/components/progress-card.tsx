import React from "react";
import { Loader2 } from "lucide-react";

export interface ProgressCardProps {
  phase: "uploading" | "analyzing" | "extracting";
}

export function ProgressCard({ phase }: ProgressCardProps) {
  const isUploading = phase === "uploading";
  const isExtracting = phase === "extracting";

  return (
    <div
      className="progress-card"
      role="status"
      aria-live="polite"
      aria-label={
        isExtracting
          ? "Reading screenshot text"
          : isUploading
          ? "Uploading screenshot"
          : "Analyzing message"
      }
    >
      <div className="progress-spinner" aria-hidden="true">
        <Loader2 size={40} className="animate-spin" />
      </div>

      <div className="progress-text">
        <h2 className="progress-title">
          {isExtracting
            ? "Reading text from screenshot"
            : isUploading
            ? "Uploading screenshot securely"
            : "Checking message for scam signals"}
        </h2>
        <p className="progress-sub">
          {isExtracting
            ? "Recognizing words, sender info, and links directly on your device."
            : isUploading
            ? "Preparing your photo for a quick check. This only takes a moment."
            : "Reviewing text, urgency patterns, and payment requests to provide safe guidance."}
        </p>
      </div>

      <style jsx>{`
        .progress-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 16px;
          max-width: 560px;
          margin: 24px auto;
        }

        .progress-spinner {
          display: grid;
          place-items: center;
          color: var(--text-main);
          animation: spin 1s linear infinite;
        }

        .progress-title {
          font-size: 1.15rem;
          font-weight: 650;
          color: var(--text-main);
          letter-spacing: -0.015em;
          margin-bottom: 6px;
        }

        .progress-sub {
          font-size: 0.95rem;
          color: var(--text-muted);
          max-width: 440px;
          margin: 0 auto;
          line-height: 1.5;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
