import React, { useState } from "react";
import { Clock, User } from "lucide-react";

export interface IncidentItem {
  incident_id: string;
  senior_id?: string;
  senior_name?: string;
  status: "NEW" | "ACKNOWLEDGED" | "RESOLVED";
  severity: "HIGH" | "MEDIUM" | "LOW";
  signals: string[];
  hold_off: string;
  safe_alternative: string;
  created_at: string;
  thumbnail_url?: string;
}

export interface IncidentCardProps {
  incident: IncidentItem;
  onUpdateStatus: (id: string, newStatus: "ACKNOWLEDGED" | "RESOLVED") => Promise<void>;
  showThumbnails?: boolean;
}

export function IncidentCard({
  incident,
  onUpdateStatus,
  showThumbnails = true,
}: IncidentCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const formatTimeAgo = (dateStr: string) => {
    try {
      const now = Date.now();
      const past = new Date(dateStr).getTime();
      const diffMinutes = Math.floor((now - past) / (1000 * 60));

      if (diffMinutes < 1) return "Just now";
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return "Recently";
    }
  };

  const handleStatus = async (status: "ACKNOWLEDGED" | "RESOLVED") => {
    setIsUpdating(true);
    try {
      await onUpdateStatus(incident.incident_id, status);
    } finally {
      setIsUpdating(false);
    }
  };

  const severityLabel =
    incident.severity === "HIGH"
      ? "High risk"
      : incident.severity === "LOW"
      ? "Routine"
      : "Caution";

  const statusLabel =
    incident.status === "NEW"
      ? "Open"
      : incident.status === "ACKNOWLEDGED"
      ? "Acknowledged"
      : "Resolved";

  return (
    <article className={`incident-row incident-${incident.severity.toLowerCase()} state-${incident.status.toLowerCase()}`}>
      <div className="incident-header">
        <div className="incident-meta-left">
          <span className={`risk-dot risk-${incident.severity.toLowerCase()}`}>
            <i />
            {severityLabel}
          </span>
          <span className={`status-label status-${incident.status.toLowerCase()}`}>
            {statusLabel}
          </span>
          {incident.senior_name ? (
            <span className="incident-senior-tag">
              <User size={13} aria-hidden="true" />
              <span>{incident.senior_name}</span>
            </span>
          ) : null}
        </div>

        <div className="incident-time">
          <Clock size={13} aria-hidden="true" />
          <span>{formatTimeAgo(incident.created_at)}</span>
        </div>
      </div>

      <div className="incident-body">
        {showThumbnails && incident.thumbnail_url ? (
          <div className="incident-thumbnail-box">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={incident.thumbnail_url}
              alt="Screenshot thumbnail"
              className="incident-thumb-img"
            />
          </div>
        ) : null}

        <div className="incident-info">
          <p className="incident-hold-off">{incident.hold_off}</p>

          {incident.signals && incident.signals.length > 0 ? (
            <ul className="incident-signals">
              {incident.signals.map((sig) => (
                <li key={sig}>{sig}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="incident-actions">
        {incident.status === "NEW" ? (
          <button
            type="button"
            className="action-btn ack-btn"
            disabled={isUpdating}
            onClick={() => handleStatus("ACKNOWLEDGED")}
          >
            Acknowledge
          </button>
        ) : null}

        {incident.status !== "RESOLVED" ? (
          <button
            type="button"
            className="action-btn resolve-btn"
            disabled={isUpdating}
            onClick={() => handleStatus("RESOLVED")}
          >
            Mark resolved
          </button>
        ) : (
          <span className="resolved-notice">Resolved</span>
        )}
      </div>

      <style jsx>{`
        .incident-row {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-left-width: 3px;
          border-radius: var(--radius-md);
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .incident-high {
          border-left-color: var(--color-danger-border);
        }

        .incident-medium {
          border-left-color: var(--color-accent-border);
        }

        .incident-low {
          border-left-color: var(--color-safe-border);
        }

        .state-resolved {
          border-left-color: var(--border-medium);
          opacity: 0.85;
        }

        .incident-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 12px;
        }

        .incident-meta-left {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .risk-dot {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-weight: 640;
          color: var(--text-main);
        }

        .risk-dot i {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          display: inline-block;
        }

        .risk-high i {
          background: var(--color-danger-border);
        }

        .risk-medium i {
          background: var(--color-accent-border);
        }

        .risk-low i {
          background: var(--color-safe-border);
        }

        .status-label {
          font: 600 11px var(--font-mono);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 2px 7px;
          border-radius: 4px;
          border: 1px solid var(--border-light);
          background: var(--bg-muted);
          color: var(--text-muted);
        }

        .status-new {
          color: var(--color-danger);
          border-color: var(--color-danger-border);
          background: var(--color-danger-subtle);
        }

        .status-acknowledged {
          color: var(--color-accent);
          border-color: var(--color-accent-border);
          background: var(--color-accent-subtle);
        }

        .status-resolved {
          color: var(--color-safe);
          border-color: var(--color-safe-border);
          background: var(--color-safe-subtle);
        }

        .incident-senior-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-weight: 550;
          color: var(--text-muted);
          padding-left: 10px;
          border-left: 1px solid var(--border-light);
        }

        .incident-time {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font: 12px var(--font-mono);
          color: var(--text-muted);
        }

        .incident-body {
          display: flex;
          gap: 14px;
        }

        .incident-thumbnail-box {
          width: 72px;
          height: 72px;
          border-radius: 6px;
          overflow: hidden;
          background-color: var(--bg-page);
          border: 1px solid var(--border-light);
          flex-shrink: 0;
        }

        .incident-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .incident-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
          min-width: 0;
        }

        .incident-hold-off {
          font-size: 14px;
          font-weight: 560;
          color: var(--text-main);
          line-height: 1.5;
        }

        .incident-signals {
          margin: 0;
          padding-left: 16px;
          display: grid;
          gap: 3px;
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.45;
        }

        .incident-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          border-top: 1px solid var(--border-light);
          padding-top: 12px;
        }

        .action-btn {
          padding: 0 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--border-light);
          min-height: 36px;
          transition: background-color 140ms ease, border-color 140ms ease;
        }

        .ack-btn {
          background-color: var(--bg-muted);
          color: var(--text-main);
        }

        .ack-btn:hover:not(:disabled) {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }

        .resolve-btn {
          background-color: var(--gallery-card);
          color: var(--text-main);
        }

        .resolve-btn:hover:not(:disabled) {
          background-color: var(--bg-muted);
          border-color: var(--border-medium);
        }

        .resolved-notice {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-safe);
        }
      `}</style>
    </article>
  );
}
