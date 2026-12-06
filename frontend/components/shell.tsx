"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  LifeBuoy,
  MessageSquareText,
  PanelLeft,
  Phone,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/brand-mark";

interface ShellProps {
  children: React.ReactNode;
  activeSection?: "landing" | "senior" | "directory" | "recovery" | "caregiver";
}

const COLLAPSED_KEY = "askme_sidebar_collapsed";

export function Shell({ children, activeSection = "senior" }: ShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLanding = activeSection === "landing";
  const isSenior = activeSection === "senior";
  const isDirectory = activeSection === "directory";
  const isRecovery = activeSection === "recovery";
  const isCaregiver = activeSection === "caregiver";

  const topbarLabel = isLanding
    ? "Overview"
    : isSenior
    ? "Message check"
    : isDirectory
    ? "Official contacts"
    : isRecovery
    ? "Recovery guide"
    : isCaregiver
    ? "Family space"
    : "";

  useEffect(() => {
    try {
      if (window.localStorage.getItem(COLLAPSED_KEY) === "1") {
        setCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeSection]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      setMobileOpen((prev) => !prev);
      return;
    }
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const verifyItems = [
    { href: "/", label: "Overview", active: isLanding, Icon: Home },
    { href: "/check", label: "Message check", active: isSenior, Icon: MessageSquareText },
    { href: "/directory", label: "Official contacts", active: isDirectory, Icon: ShieldCheck },
  ];

  const supportItems = [
    { href: "/recovery", label: "If you clicked", active: isRecovery, Icon: LifeBuoy },
    { href: "/caregiver", label: "For family", active: isCaregiver, Icon: UsersRound },
  ];

  return (
    <div className={`app-shell ${collapsed ? "app-shell-collapsed" : ""}`}>
      <aside className="app-rail">
        <div className="rail-top">
          <Link href="/" className="rail-brand" title="AskMe">
            <BrandMark size={20} />
            {!collapsed && <span>AskMe</span>}
          </Link>
        </div>

        <div className="rail-body">
          <nav className="rail-group" aria-label="Verification tools">
            {!collapsed && <h2 className="rail-heading">Verify</h2>}
            {verifyItems.map(({ href, label, active, Icon }) => (
              <Link
                key={href}
                href={href}
                className={active ? "rail-link rail-link-active" : "rail-link"}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                data-tooltip={collapsed ? label : undefined}
              >
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </Link>
            ))}
          </nav>

          {collapsed ? <div className="rail-divider" aria-hidden="true" /> : null}

          <nav className="rail-group" aria-label="Support and family">
            {!collapsed && <h2 className="rail-heading">Support</h2>}
            {supportItems.map(({ href, label, active, Icon }) => (
              <Link
                key={href}
                href={href}
                className={active ? "rail-link rail-link-active" : "rail-link"}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                data-tooltip={collapsed ? label : undefined}
              >
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </Link>
            ))}
          </nav>

          <div className="rail-bottom">
            {collapsed ? (
              <a
                href="tel:1930"
                className="rail-helpline-icon"
                aria-label="Dial 1930 National Cyber Crime Helpline"
                title="Dial 1930 (India Cyber Helpline)"
              >
                <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : (
              <div className="rail-helpline-card">
                <span className="rail-helpline-label">24x7 India Cyber Helpline</span>
                <a href="tel:1930" className="rail-helpline-call">
                  <Phone size={14} strokeWidth={1.9} aria-hidden="true" />
                  <span>Dial 1930</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="sidebar-trigger-btn"
              onClick={handleToggleSidebar}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <PanelLeft size={17} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="topbar-sep" aria-hidden="true" />
            <Link href="/" className="mobile-brand">
              <BrandMark size={18} />
              <span>AskMe</span>
            </Link>
            {topbarLabel ? <div className="topbar-title">{topbarLabel}</div> : null}
          </div>

          <div className="topbar-controls">
            {isLanding && (
              <Link href="/check" className="topbar-cta-link">
                Check a message
              </Link>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="app-main" id="main-content">
          <div className="shell-container">{children}</div>
        </main>
      </div>

      {mobileOpen && (
        <div className="mobile-nav-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="mobile-backdrop" onClick={() => setMobileOpen(false)} />
          <div className="mobile-drawer">
            <div className="mobile-drawer-head">
              <Link href="/" className="rail-brand" onClick={() => setMobileOpen(false)}>
                <BrandMark size={20} />
                <span>AskMe</span>
              </Link>
              <button
                type="button"
                className="mobile-close-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mobile-drawer-body">
              <nav className="rail-group" aria-label="Mobile verification navigation">
                <h2 className="rail-heading">Verify</h2>
                {verifyItems.map(({ href, label, active, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={active ? "rail-link rail-link-active" : "rail-link"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>

              <nav className="rail-group" aria-label="Mobile support navigation">
                <h2 className="rail-heading">Support</h2>
                {supportItems.map(({ href, label, active, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={active ? "rail-link rail-link-active" : "rail-link"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>

              <div className="rail-bottom">
                <div className="rail-helpline-card">
                  <span className="rail-helpline-label">24x7 India Cyber Helpline</span>
                  <a href="tel:1930" className="rail-helpline-call">
                    <Phone size={14} strokeWidth={1.9} aria-hidden="true" />
                    <span>Dial 1930</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
