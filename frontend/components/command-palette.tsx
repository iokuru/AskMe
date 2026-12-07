"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LifeBuoy,
  MessageSquareText,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { OFFICIAL_INDIA_DIRECTORY } from "@/lib/india-data";
import { sampleScenarios } from "@/components/practice-scenarios";
import { getCheckHistory } from "@/lib/storage";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  group: "Tools" | "Recent checks" | "Common scams" | "Official helplines";
  title: string;
  subtitle: string;
  href: string;
  external?: boolean;
  keywords: string;
}

const TOOL_ITEMS: PaletteItem[] = [
  {
    id: "tool-check",
    group: "Tools",
    title: "Message check",
    subtitle: "Upload a screenshot or paste suspicious SMS or WhatsApp text",
    href: "/check",
    keywords: "screenshot ocr upload text sms whatsapp scan message",
  },
  {
    id: "tool-directory",
    group: "Tools",
    title: "Official contacts & link check",
    subtitle: "Check URLs, .apk files, UPI IDs, and verified Indian helplines",
    href: "/directory",
    keywords: "url link apk upi handle directory phone bank verify",
  },
  {
    id: "tool-recovery",
    group: "Tools",
    title: "If you clicked or paid",
    subtitle: "First-hour recovery checklist and 1930 complaint builder",
    href: "/recovery",
    keywords: "paid clicked otp hacked anydesk apk recovery 1930",
  },
  {
    id: "tool-family",
    group: "Tools",
    title: "For family",
    subtitle: "Caregiver feed and invite codes for parents and relatives",
    href: "/caregiver",
    keywords: "family caregiver alerts invite feed mom dad",
  },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo<PaletteItem[]>(() => {
    const recentItems: PaletteItem[] = open
      ? getCheckHistory()
          .slice(0, 3)
          .map((h) => ({
            id: `recent-${h.id}`,
            group: "Recent checks",
            title: h.summary,
            subtitle: `${h.severity} risk`,
            href: "/check",
            keywords: `${h.summary} ${h.severity} recent history`.toLowerCase(),
          }))
      : [];

    const scamItems: PaletteItem[] = sampleScenarios.map((s) => ({
      id: `scam-${s.id}`,
      group: "Common scams",
      title: s.title,
      subtitle: s.category,
      href: `/check?example=${encodeURIComponent(s.id)}`,
      keywords: `${s.title} ${s.category} ${s.message}`.toLowerCase(),
    }));

    const directoryItems: PaletteItem[] = OFFICIAL_INDIA_DIRECTORY.map((d) => ({
      id: `dir-${d.id}`,
      group: "Official helplines",
      title: d.name,
      subtitle: d.phone ? `${d.phone} · ${d.domain}` : d.domain,
      href: d.phone ? `tel:${d.phone.replace(/\s+/g, "")}` : "/directory",
      external: Boolean(d.phone),
      keywords: `${d.name} ${d.domain} ${d.phone || ""} ${d.category}`.toLowerCase(),
    }));

    return [...TOOL_ITEMS, ...recentItems, ...scamItems, ...directoryItems];
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const activateItem = (item: PaletteItem) => {
    onClose();
    if (item.external) {
      window.location.href = item.href;
    } else {
      router.push(item.href);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown" && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
      return;
    }
    if (e.key === "ArrowUp" && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      return;
    }
    if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      activateItem(filtered[activeIndex]);
    }
  };

  const renderIcon = (item: PaletteItem) => {
    if (item.id === "tool-check") return <MessageSquareText size={16} aria-hidden="true" />;
    if (item.id === "tool-directory") return <ShieldCheck size={16} aria-hidden="true" />;
    if (item.id === "tool-recovery") return <LifeBuoy size={16} aria-hidden="true" />;
    if (item.id === "tool-family") return <UsersRound size={16} aria-hidden="true" />;
    if (item.group === "Common scams") return <ShieldAlert size={16} aria-hidden="true" />;
    return <Phone size={16} aria-hidden="true" />;
  };

  return (
    <div
      className="palette-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search tools, scams, and helplines"
      onKeyDown={handleKeyDown}
    >
      <div className="palette-backdrop" onClick={onClose} />
      <div className="palette-modal">
        <div className="palette-input-row">
          <Search size={16} className="palette-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to tools, scams, SBI, 1930, Aadhaar..."
            className="palette-input"
            aria-label="Search tools, scams, and official helplines"
          />
          <button
            type="button"
            className="palette-close"
            onClick={onClose}
            aria-label="Close quick search"
          >
            <X size={15} />
          </button>
        </div>

        <div className="palette-results" role="listbox">
          {filtered.length === 0 ? (
            <div className="palette-empty">
              No matches for &ldquo;{query}&rdquo;. Try searching SBI, BESCOM, KYC, UPI, or 1930.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`palette-row ${idx === activeIndex ? "palette-row-active" : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => activateItem(item)}
              >
                <span className="palette-row-icon">{renderIcon(item)}</span>
                <div className="palette-row-text">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>
                <span className="palette-row-group">{item.group}</span>
                <ArrowRight size={14} className="palette-row-arrow" aria-hidden="true" />
              </button>
            ))
          )}
        </div>

        <div className="palette-footer">
          <span>Use Up / Down and Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>

      <style jsx>{`
        .palette-overlay {
          position: fixed;
          inset: 0;
          z-index: 250;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: min(14vh, 110px) 16px 24px;
        }

        .palette-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
        }

        .palette-modal {
          position: relative;
          z-index: 251;
          width: min(580px, 100%);
          border: 1px solid var(--border-medium);
          border-radius: 12px;
          background: var(--gallery-card);
          box-shadow: var(--shadow-lg);
          overflow: hidden;
        }

        .palette-input-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border-bottom: 1px solid var(--border-light);
        }

        :global(.palette-search-icon) {
          color: var(--text-muted);
          flex: none;
        }

        .palette-input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: var(--text-main);
          font-size: 14.5px;
        }

        .palette-close {
          display: grid;
          place-items: center;
          width: 28px;
          height: 28px;
          border: 1px solid var(--border-light);
          border-radius: 6px;
          background: var(--bg-page);
          color: var(--text-muted);
          cursor: pointer;
        }

        .palette-results {
          max-height: 360px;
          overflow-y: auto;
          padding: 6px;
          display: grid;
          gap: 2px;
        }

        .palette-row {
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          padding: 9px 10px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--text-main);
          text-align: left;
          cursor: pointer;
        }

        .palette-row-active {
          background: var(--bg-muted);
        }

        .palette-row-icon {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border: 1px solid var(--border-light);
          border-radius: 7px;
          background: var(--bg-page);
          color: var(--text-muted);
          flex: none;
        }

        .palette-row-active .palette-row-icon {
          color: var(--color-primary);
        }

        .palette-row-text {
          flex: 1;
          min-width: 0;
          display: grid;
          gap: 1px;
        }

        .palette-row-text strong {
          font-size: 13.5px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .palette-row-text span {
          font-size: 12px;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .palette-row-group {
          font-size: 11.5px;
          color: var(--text-subtle);
          flex: none;
        }

        :global(.palette-row-arrow) {
          color: var(--text-muted);
          flex: none;
        }

        .palette-empty {
          padding: 28px 16px;
          text-align: center;
          font-size: 13.5px;
          color: var(--text-muted);
        }

        .palette-footer {
          display: flex;
          justify-content: space-between;
          padding: 8px 14px;
          border-top: 1px solid var(--border-light);
          background: var(--chrome-bg);
          font-size: 11.5px;
          color: var(--text-muted);
        }

        @media (max-width: 520px) {
          .palette-row-group {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
