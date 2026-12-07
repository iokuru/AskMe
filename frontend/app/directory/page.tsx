"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/shell";
import {
  OFFICIAL_INDIA_DIRECTORY,
  extractRegistrableDomain,
  inspectLinkOrHandle,
  lookupDomainRegistrationRdap,
  type DirectoryEntry,
  type DomainAgeLookupResult,
} from "@/lib/india-data";
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const CATEGORIES: Array<"All" | DirectoryEntry["category"]> = [
  "All",
  "Cyber Crime",
  "Banks & UPI",
  "Government",
  "Delivery & Utilities",
];

const QUICK_EXAMPLES = [
  "bit.ly/indpost-pkg",
  "KYC_Update.apk",
  "sbi-reward-redeem.in",
  "cashback@okicici",
  "1930",
];

export default function DirectoryPage() {
  const [queryInput, setQueryInput] = useState("");
  const [dirSearch, setDirSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | DirectoryEntry["category"]>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rdapResult, setRdapResult] = useState<DomainAgeLookupResult | null>(null);
  const [rdapLoading, setRdapLoading] = useState(false);

  const inspection = useMemo(() => inspectLinkOrHandle(queryInput), [queryInput]);
  const registrableDomain = useMemo(
    () =>
      inspection.kind === "url" && inspection.extractedTarget
        ? extractRegistrableDomain(inspection.extractedTarget)
        : null,
    [inspection]
  );

  useEffect(() => {
    setRdapResult(null);
    setRdapLoading(false);
  }, [queryInput]);

  const handleDomainAgeCheck = async () => {
    if (!registrableDomain || rdapLoading) return;
    setRdapLoading(true);
    try {
      const lookup = await lookupDomainRegistrationRdap(registrableDomain);
      setRdapResult(lookup);
    } finally {
      setRdapLoading(false);
    }
  };

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return OFFICIAL_INDIA_DIRECTORY.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        (item.phone && item.phone.toLowerCase().includes(q)) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [dirSearch, selectedCategory]);

  const handleCopyPhone = async (id: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Shell activeSection="directory">
      <div className="dir-page">
        <header className="dir-header">
          <h1>Check a link or find official support</h1>
          <p>
            Verify suspicious URLs, .apk files, or UPI IDs before tapping, and use verified Indian helplines instead of searching phone numbers online.
          </p>
        </header>

        <section className="inspector-panel" aria-labelledby="inspector-heading">
          <div className="inspector-head">
            <h2 id="inspector-heading">Quick link, UPI ID, or number check</h2>
            <p>Runs locally in your browser. Nothing is stored or sent out.</p>
          </div>

          <div className="inspector-form">
            <label htmlFor="link-check-input" className="sr-only">
              Paste website link, .apk filename, UPI ID, or phone number
            </label>
            <input
              id="link-check-input"
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Paste e.g. bit.ly/indpost-pkg, KYC_Update.apk, merchant@ybl, or 9810012345"
              className="inspector-input"
            />
            {queryInput && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setQueryInput("")}
              >
                Clear
              </button>
            )}
          </div>

          <div className="quick-examples">
            <span>Try:</span>
            {QUICK_EXAMPLES.map((sample) => (
              <button
                key={sample}
                type="button"
                className="sample-link-btn"
                onClick={() => setQueryInput(sample)}
              >
                {sample}
              </button>
            ))}
          </div>

          <div
            className={`inspection-result ${
              inspection.kind === "empty"
                ? "verdict-idle"
                : `verdict-${inspection.verdict.toLowerCase()}`
            }`}
            role="status"
          >
            <div className="verdict-title-row">
              {inspection.kind === "empty" ? (
                <Search size={17} className="verdict-idle-icon" aria-hidden="true" />
              ) : inspection.verdict === "SAFE" ? (
                <ShieldCheck size={18} className="verdict-safe-icon" aria-hidden="true" />
              ) : (
                <ShieldAlert
                  size={18}
                  className={inspection.verdict === "DANGER" ? "verdict-danger-icon" : "verdict-caution-icon"}
                  aria-hidden="true"
                />
              )}
              <strong>{inspection.headline}</strong>
            </div>
            <p className="verdict-desc">{inspection.explanation}</p>
            <p className="verdict-next">{inspection.nextStep}</p>
            {registrableDomain && (
              <div className="rdap-row">
                <button
                  type="button"
                  className="rdap-btn"
                  onClick={handleDomainAgeCheck}
                  disabled={rdapLoading}
                >
                  <Clock size={14} aria-hidden="true" />
                  <span>
                    {rdapLoading
                      ? `Checking ${registrableDomain} age...`
                      : `Check domain age (${registrableDomain})`}
                  </span>
                </button>
                {rdapResult && (
                  <p className={`rdap-note rdap-${rdapResult.status}`} role="status">
                    {rdapResult.message}
                  </p>
                )}
              </div>
            )}
            {(inspection.kind === "unknown" || queryInput.trim().length > 35) && (
              <Link
                href={`/check?text=${encodeURIComponent(queryInput.trim())}`}
                className="route-full-check"
              >
                <span>Check full message in Message check</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        <section className="directory-section" aria-labelledby="official-dir-heading">
          <div className="dir-toolbar">
            <div>
              <h2 id="official-dir-heading">Official Indian banks, portals & helplines</h2>
              <p>Bookmark these verified numbers and web addresses instead of calling numbers from SMS or ads.</p>
            </div>

            <div className="dir-search-wrap">
              <Search size={15} className="dir-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Search SBI, HDFC, Aadhaar, 1930..."
                className="dir-search-input"
                aria-label="Search official India directory"
              />
            </div>
          </div>

          <div className="category-tabs" role="tablist" aria-label="Filter official directory by category">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`cat-tab ${selectedCategory === category ? "cat-active" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredDirectory.length === 0 ? (
            <div className="empty-dir">
              <p>No official entries matched &ldquo;{dirSearch}&rdquo;.</p>
            </div>
          ) : (
            <div className="dir-grid">
              {filteredDirectory.map((entry) => (
                <article key={entry.id} className="dir-card">
                  <div className="dir-card-head">
                    <div>
                      <h3>{entry.name}</h3>
                      <span className="dir-cat">{entry.category}</span>
                    </div>
                  </div>
                  <p className="dir-note">{entry.note}</p>
                  <div className="dir-actions">
                    {entry.phone && (
                      <div className="phone-group">
                        <a
                          href={`tel:${entry.phone.replace(/\s+/g, "")}`}
                          className="dir-btn dir-btn-primary"
                        >
                          <Phone size={14} aria-hidden="true" />
                          <span>Call {entry.phone}</span>
                        </a>
                        <button
                          type="button"
                          className="copy-icon-btn"
                          onClick={() => handleCopyPhone(entry.id, entry.phone!)}
                          aria-label={`Copy ${entry.name} number`}
                        >
                          {copiedId === entry.id ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                    )}
                    <a
                      href={entry.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dir-btn"
                    >
                      <span>{entry.domain}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        .dir-page {
          max-width: 1120px;
          margin: 4px auto 0;
          display: grid;
          gap: 28px;
          color: var(--text-main);
        }

        .dir-header {
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border-light);
        }

        .dir-header h1 {
          margin: 0 0 8px;
          font-size: clamp(24px, 3vw, 34px);
          line-height: 1.15;
          letter-spacing: -0.025em;
          font-weight: 650;
        }

        .dir-header p {
          margin: 0;
          max-width: 68ch;
          color: var(--text-muted);
          font-size: 15px;
          line-height: 1.5;
        }

        .inspector-panel {
          padding: 20px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          display: grid;
          gap: 14px;
        }

        .inspector-head h2 {
          margin: 0 0 4px;
          font-size: 17px;
          font-weight: 620;
        }

        .inspector-head p {
          margin: 0;
          color: var(--text-muted);
          font-size: 13.5px;
        }

        .inspector-form {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .inspector-input {
          flex: 1;
          min-width: 0;
          min-height: 46px;
          padding: 10px 14px;
          border: 1px solid var(--border-medium);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-main);
          font-size: 14.5px;
        }

        .inspector-input:focus {
          outline: 2px solid var(--border-focus);
          outline-offset: 1px;
        }

        .clear-btn {
          min-height: 46px;
          padding: 0 14px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-muted);
          color: var(--text-main);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .quick-examples {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          font-size: 12.5px;
          color: var(--text-muted);
        }

        .sample-link-btn {
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-muted);
          color: var(--text-main);
          padding: 4px 10px;
          font-size: 12.5px;
          cursor: pointer;
        }

        .sample-link-btn:hover {
          border-color: var(--border-medium);
        }

        .inspection-result {
          padding: 16px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          box-shadow: var(--shadow-card);
          display: grid;
          gap: 6px;
        }

        .verdict-idle {
          background: var(--bg-muted);
          border-color: var(--border-light);
        }

        .verdict-danger {
          border-color: var(--border-light);
        }

        .verdict-caution {
          border-color: var(--border-light);
        }

        .verdict-safe {
          border-color: var(--border-light);
        }

        .verdict-idle-icon {
          color: var(--text-muted);
          flex: none;
        }

        .verdict-danger-icon {
          color: var(--color-danger-border);
          flex: none;
        }

        .verdict-caution-icon {
          color: var(--color-accent-border);
          flex: none;
        }

        .verdict-safe-icon {
          color: var(--color-safe-border);
          flex: none;
        }

        .verdict-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 15px;
          color: var(--text-main);
        }

        .verdict-danger .verdict-title-row {
          color: var(--danger-title);
        }

        .verdict-caution .verdict-title-row {
          color: var(--warning-title);
        }

        .verdict-safe .verdict-title-row {
          color: var(--safe-title);
        }

        .verdict-desc {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.5;
          color: var(--text-main);
        }

        .verdict-next {
          margin: 0;
          font-size: 13px;
          color: var(--text-muted);
        }

        .rdap-row {
          margin-top: 6px;
          display: grid;
          gap: 8px;
          justify-items: start;
        }

        .rdap-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: 6px;
          border: 1px solid var(--border-light);
          background: var(--gallery-card);
          color: var(--text-main);
          font-size: 12.5px;
          font-weight: 560;
          cursor: pointer;
          font-family: inherit;
        }

        .rdap-btn:hover:not(:disabled) {
          border-color: var(--border-medium);
          background: var(--bg-card-hover);
        }

        .rdap-btn:disabled {
          opacity: 0.7;
          cursor: wait;
        }

        .rdap-note {
          margin: 0;
          padding: 8px 11px;
          border-radius: 6px;
          border: 1px solid var(--border-light);
          background: var(--gallery-card);
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--text-main);
        }

        .rdap-new {
          border-color: var(--color-danger-border);
          color: var(--danger-title);
        }

        .rdap-established {
          border-color: var(--color-safe-border);
          color: var(--safe-title);
        }

        :global(.route-full-check) {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
          font-size: 13px;
          font-weight: 600;
          color: var(--link-color);
          text-decoration: none;
        }

        :global(.route-full-check:hover) {
          text-decoration: underline;
        }

        .directory-section {
          display: grid;
          gap: 16px;
        }

        .dir-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
          flex-wrap: wrap;
        }

        .dir-toolbar h2 {
          margin: 0 0 4px;
          font-size: 19px;
          font-weight: 620;
        }

        .dir-toolbar p {
          margin: 0;
          color: var(--text-muted);
          font-size: 13.5px;
        }

        .dir-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          min-width: 260px;
          flex: 0 1 320px;
        }

        :global(.dir-search-icon) {
          position: absolute;
          left: 12px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .dir-search-input {
          width: 100%;
          min-height: 42px;
          padding: 8px 12px 8px 34px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-main);
          font-size: 13.5px;
        }

        .category-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .cat-tab {
          padding: 7px 13px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 550;
          cursor: pointer;
        }

        .cat-active {
          border-color: var(--link-color);
          color: var(--text-main);
          background: var(--bg-secondary);
        }

        .dir-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .dir-card {
          padding: 16px 18px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .dir-card-head h3 {
          margin: 0 0 2px;
          font-size: 15.5px;
          font-weight: 620;
        }

        .dir-cat {
          font-size: 12px;
          color: var(--text-muted);
        }

        .dir-note {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.5;
          color: var(--text-muted);
          flex: 1;
        }

        .dir-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          padding-top: 6px;
        }

        .phone-group {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        :global(.dir-btn) {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-main);
          font-size: 13px;
          font-weight: 580;
          text-decoration: none;
        }

        :global(.dir-btn:hover) {
          border-color: var(--border-medium);
        }

        :global(.dir-btn-primary) {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: var(--button-on-primary);
        }

        .copy-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-page);
          color: var(--text-muted);
          cursor: pointer;
        }

        .copy-icon-btn:hover {
          color: var(--text-main);
        }

        .empty-dir {
          padding: 28px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          text-align: center;
          color: var(--text-muted);
        }

        @media (max-width: 760px) {
          .inspector-card {
            padding: 16px;
          }
          .inspector-form {
            flex-wrap: wrap;
          }
          .inspector-input {
            min-width: 0;
            flex: 1 1 200px;
          }
          .clear-btn,
          .rdap-btn {
            min-height: 42px;
          }
          .category-tabs {
            flex-wrap: nowrap;
            overflow-x: auto;
            padding-bottom: 4px;
            -webkit-overflow-scrolling: touch;
          }
          .cat-tab {
            flex: none;
            min-height: 40px;
          }
          .dir-grid {
            grid-template-columns: 1fr;
          }
          .dir-search-wrap {
            width: 100%;
            min-width: 0;
            flex: 1 1 100%;
          }
          :global(.dir-btn),
          .copy-icon-btn {
            min-height: 42px;
          }
          .copy-icon-btn {
            width: 42px;
          }
        }
      `}</style>
    </Shell>
  );
}
