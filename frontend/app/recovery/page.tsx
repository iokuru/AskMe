"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { RECOVERY_SCENARIOS, type RecoveryScenarioId } from "@/lib/india-data";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Phone,
  Share2,
} from "lucide-react";

const STORAGE_KEY = "askme_recovery_checked_v1";

export default function RecoveryPage() {
  const [selectedId, setSelectedId] = useState<RecoveryScenarioId>("upi-paid");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [amount, setAmount] = useState("");
  const [bankOrApp, setBankOrApp] = useState("");
  const [scammerInfo, setScammerInfo] = useState("");
  const [copiedNote, setCopiedNote] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setCheckedSteps(parsed);
        }
      }
    } catch {
      // ignore unavailable storage
    }
  }, []);

  const toggleStep = (stepId: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const activeScenario =
    RECOVERY_SCENARIOS.find((s) => s.id === selectedId) || RECOVERY_SCENARIOS[0];

  const completedCount = activeScenario.steps.filter(
    (s) => Boolean(checkedSteps[`${activeScenario.id}:${s.id}`])
  ).length;

  const summaryLines = [
    `Incident type: ${activeScenario.label}`,
    amount.trim() ? `Amount involved: ${amount.trim()}` : null,
    bankOrApp.trim() ? `Bank / UPI app: ${bankOrApp.trim()}` : null,
    scammerInfo.trim() ? `Scammer phone / UPI ID / link: ${scammerInfo.trim()}` : null,
    `Time noted: ${new Date().toLocaleString("en-IN")}`,
    "Next step: Report on 1930 / https://cybercrime.gov.in",
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryLines);
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Urgent fraud help note:\n${summaryLines}`
  )}`;

  const handleDownloadNote = () => {
    const content = [
      "AskMe - 1930 / Cyber Crime Report Note",
      "======================================",
      summaryLines,
      "",
      "Action Checklist:",
      ...activeScenario.steps.map(
        (step, idx) =>
          `${idx + 1}. [${checkedSteps[`${activeScenario.id}:${step.id}`] ? "DONE" : "TODO"}] ${step.title} - ${step.detail}`
      ),
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "askme-1930-report.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell activeSection="recovery">
      <div className="recovery-page">
        <header className="rec-header">
          <div>
            <h1>If you already clicked or paid</h1>
            <p>
              Stay calm and follow these steps in order. The first hour is the best window for Indian cyber police (1930) to put a hold on transferred funds.
            </p>
          </div>
          <div className="rec-emergency-links">
            <a href="tel:1930" className="em-call-btn">
              <Phone size={15} aria-hidden="true" />
              <span>Dial 1930</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="em-portal-btn"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </header>

        <section className="scenario-picker" aria-label="Choose what happened">
          <h2>1. What happened?</h2>
          <div className="scenario-buttons">
            {RECOVERY_SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`scenario-btn ${selectedId === item.id ? "scenario-active" : ""}`}
                onClick={() => setSelectedId(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <div className="recovery-grid">
          <section className="checklist-panel" aria-labelledby="checklist-heading">
            <div className="checklist-head">
              <div>
                <h2 id="checklist-heading">2. Steps to take right now</h2>
                <p className="urgency-note">{activeScenario.urgencyNote}</p>
              </div>
              <span className="progress-count">
                {completedCount} of {activeScenario.steps.length} done
              </span>
            </div>

            <ol className="steps-checklist">
              {activeScenario.steps.map((step) => {
                const key = `${activeScenario.id}:${step.id}`;
                const done = Boolean(checkedSteps[key]);
                return (
                  <li key={step.id} className={done ? "step-done" : ""}>
                    <button
                      type="button"
                      className="step-toggle"
                      aria-pressed={done}
                      onClick={() => toggleStep(key)}
                    >
                      <span className="checkbox-box" aria-hidden="true">
                        {done ? <Check size={13} strokeWidth={2.5} /> : null}
                      </span>
                      <div className="step-text">
                        <strong>{step.title}</strong>
                        <p>{step.detail}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="checklist-foot">
              <Link href="/directory" className="dir-cross-link">
                Look up official bank card-block numbers in Official contacts
              </Link>
            </div>
          </section>

          <aside className="note-builder" aria-labelledby="note-builder-heading">
            <h2 id="note-builder-heading">3. Keep details ready for 1930</h2>
            <p className="note-sub">
              Jot down quick details locally so you or a relative can read them out clearly when calling 1930 or filing on cybercrime.gov.in.
            </p>

            <div className="note-fields">
              <label>
                <span>Amount involved (if any)</span>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. Rs 4,500"
                />
              </label>
              <label>
                <span>Bank or UPI app used</span>
                <input
                  type="text"
                  value={bankOrApp}
                  onChange={(e) => setBankOrApp(e.target.value)}
                  placeholder="e.g. SBI / PhonePe"
                />
              </label>
              <label>
                <span>Scammer phone, UPI ID, or link</span>
                <input
                  type="text"
                  value={scammerInfo}
                  onChange={(e) => setScammerInfo(e.target.value)}
                  placeholder="e.g. +91 98100XXXXX"
                />
              </label>
            </div>

            <div className="note-actions">
              <button type="button" className="copy-note-btn" onClick={handleCopySummary}>
                {copiedNote ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedNote ? "Copied details" : "Copy 1930 summary"}</span>
              </button>
              <button type="button" className="copy-note-btn" onClick={handleDownloadNote}>
                <Download size={14} aria-hidden="true" />
                <span>Download 1930 report (.txt)</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="wa-help-btn"
              >
                <Share2 size={14} aria-hidden="true" />
                <span>Send to family on WhatsApp</span>
              </a>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .recovery-page {
          max-width: 1120px;
          margin: 4px auto 0;
          display: grid;
          gap: 24px;
          color: var(--text-main);
        }

        .rec-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border-light);
        }

        .rec-header h1 {
          margin: 0 0 8px;
          font-size: clamp(24px, 3vw, 34px);
          line-height: 1.15;
          letter-spacing: -0.025em;
          font-weight: 650;
        }

        .rec-header p {
          margin: 0;
          max-width: 64ch;
          color: var(--text-muted);
          font-size: 15px;
          line-height: 1.5;
        }

        .rec-emergency-links {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        :global(.em-call-btn) {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 16px;
          border-radius: var(--radius-sm);
          background: var(--danger-btn-bg);
          color: var(--danger-btn-ink);
          font-size: 14px;
          font-weight: 650;
          text-decoration: none;
          transition: background 140ms ease;
        }

        :global(.em-call-btn:hover) {
          background: var(--danger-btn-hover);
        }

        :global(.em-portal-btn) {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-main);
          font-size: 13.5px;
          font-weight: 580;
          text-decoration: none;
        }

        .scenario-picker h2 {
          margin: 0 0 10px;
          font-size: 16px;
          font-weight: 620;
        }

        .scenario-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .scenario-btn {
          padding: 9px 14px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-muted);
          font-size: 13.5px;
          font-weight: 560;
          cursor: pointer;
          text-align: left;
        }

        .scenario-btn:hover {
          color: var(--text-main);
          border-color: var(--border-medium);
        }

        .scenario-active {
          border-color: var(--link-color);
          background: var(--bg-secondary);
          color: var(--text-main);
          font-weight: 620;
        }

        .recovery-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.85fr);
          gap: 20px;
          align-items: start;
        }

        .checklist-panel,
        .note-builder {
          padding: 20px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          box-shadow: var(--shadow-card);
          display: grid;
          gap: 16px;
        }

        .checklist-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--border-light);
        }

        .checklist-head h2,
        .note-builder h2 {
          margin: 0 0 4px;
          font-size: 17px;
          font-weight: 620;
        }

        .urgency-note,
        .note-sub {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.5;
          color: var(--text-muted);
        }

        .progress-count {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--link-color);
          white-space: nowrap;
        }

        .steps-checklist {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 10px;
        }

        .step-toggle {
          width: 100%;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px 14px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-main);
          text-align: left;
          cursor: pointer;
        }

        .step-done .step-toggle {
          background: var(--bg-muted);
          opacity: 0.82;
        }

        .checkbox-box {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          margin-top: 2px;
          flex: none;
          border: 1.5px solid var(--border-medium);
          border-radius: 5px;
          background: var(--gallery-card);
          color: var(--button-on-primary);
        }

        .step-done .checkbox-box {
          background: var(--color-primary);
          border-color: var(--color-primary);
        }

        .step-text strong {
          display: block;
          font-size: 14.5px;
          font-weight: 600;
          margin-bottom: 3px;
        }

        .step-done .step-text strong {
          text-decoration: line-through;
        }

        .step-text p {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: var(--text-muted);
        }

        .checklist-foot {
          padding-top: 6px;
        }

        :global(.dir-cross-link) {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--link-color);
          text-decoration: none;
        }

        :global(.dir-cross-link:hover) {
          text-decoration: underline;
        }

        .note-fields {
          display: grid;
          gap: 12px;
        }

        .note-fields label {
          display: grid;
          gap: 5px;
          font-size: 13px;
          font-weight: 550;
          color: var(--text-main);
        }

        .note-fields input {
          min-height: 42px;
          padding: 8px 12px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-main);
          font-size: 13.5px;
        }

        .note-actions {
          display: grid;
          gap: 8px;
        }

        .copy-note-btn,
        :global(.wa-help-btn) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 42px;
          padding: 9px 14px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-main);
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }

        .copy-note-btn:hover,
        :global(.wa-help-btn:hover) {
          border-color: var(--border-medium);
          background: var(--bg-muted);
        }

        @media (max-width: 880px) {
          .recovery-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .rec-emergency-links {
            width: 100%;
          }
          :global(.em-call-btn),
          :global(.em-portal-btn) {
            flex: 1 1 100%;
            justify-content: center;
            min-height: 46px;
          }
          .scenario-buttons {
            display: grid;
            grid-template-columns: 1fr;
          }
          .scenario-btn {
            min-height: 44px;
          }
          .checklist-panel,
          .note-builder {
            padding: 16px;
          }
          .copy-note-btn,
          :global(.wa-help-btn) {
            min-height: 46px;
          }
        }
      `}</style>
    </Shell>
  );
}
