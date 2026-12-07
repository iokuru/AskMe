"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  LifeBuoy,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Search,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/brand-mark";
import { CommandPalette } from "@/components/command-palette";

interface ShellProps {
  children: React.ReactNode;
  activeSection?: "landing" | "senior" | "directory" | "recovery" | "caregiver";
}

const COLLAPSED_KEY = "askme_sidebar_collapsed";

export function Shell({ children, activeSection = "senior" }: ShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const toggleCollapsed = () => {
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
            <BrandMark size={21} />
            {!collapsed && <span>AskMe</span>}
          </Link>
        </div>

        <button
          type="button"
          className="rail-search-btn"
          onClick={() => setPaletteOpen(true)}
          aria-label="Quick search tools, scams, and helplines"
          data-tooltip={collapsed ? "Quick search (Ctrl+K)" : undefined}
        >
          <span className="rail-search-left">
            <Search size={15} strokeWidth={1.8} aria-hidden="true" />
            {!collapsed && <span>Quick search...</span>}
          </span>
          {!collapsed && <kbd className="rail-search-kbd">Ctrl K</kbd>}
        </button>

        <div className="rail-body">
          <nav className="rail-group" aria-label="Verification tools">
            {!collapsed && <h2 className="rail-heading">Tools</h2>}
            {verifyItems.map(({ href, label, active, Icon }) => (
              <Link
                key={href}
                href={href}
                className={active ? "rail-link rail-link-active" : "rail-link"}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                data-tooltip={collapsed ? label : undefined}
              >
                <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </Link>
            ))}
          </nav>

          <nav className="rail-group" aria-label="Support and family">
            {!collapsed && <h2 className="rail-heading">Help & family</h2>}
            {supportItems.map(({ href, label, active, Icon }) => (
              <Link
                key={href}
                href={href}
                className={active ? "rail-link rail-link-active" : "rail-link"}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                data-tooltip={collapsed ? label : undefined}
              >
                <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </Link>
            ))}
          </nav>

          <div className="rail-bottom">
            {collapsed ? (
              <a
                href="tel:1930"
                className="rail-helpline-icon"
                aria-label="Dial 1930 India Cyber Helpline"
                data-tooltip="Dial 1930 (Cyber Helpline)"
              >
                <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : (
              <div className="rail-helpline-row">
                <a href="tel:1930" className="rail-helpline-call">
                  <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>Dial 1930</span>
                </a>
                <span className="rail-helpline-sub">Cyber Helpline</span>
              </div>
            )}

            <button
              type="button"
              className="rail-collapse-footer-btn"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              data-tooltip={collapsed ? "Expand sidebar" : undefined}
            >
              {collapsed ? (
                <PanelLeftOpen size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={17} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <Link href="/" className="mobile-brand">
              <BrandMark size={19} />
              <span>AskMe</span>
            </Link>
            {topbarLabel ? <div className="topbar-title">{topbarLabel}</div> : null}
          </div>

          <div className="topbar-controls">
            <button
              type="button"
              className="mobile-search-btn"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick search"
            >
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            {isLanding ? (
              <Link href="/check" className="topbar-cta-link">
                Check a message
              </Link>
            ) : (
              <Link href="/caregiver" className="topbar-cta-link">
                For family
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
              <button
                type="button"
                className="rail-search-btn"
                onClick={() => {
                  setMobileOpen(false);
                  setPaletteOpen(true);
                }}
              >
                <span className="rail-search-left">
                  <Search size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Quick search...</span>
                </span>
              </button>

              <nav className="rail-group" aria-label="Mobile tools navigation">
                <h2 className="rail-heading">Tools</h2>
                {verifyItems.map(({ href, label, active, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={active ? "rail-link rail-link-active" : "rail-link"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>

              <nav className="rail-group" aria-label="Mobile help navigation">
                <h2 className="rail-heading">Help & family</h2>
                {supportItems.map(({ href, label, active, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={active ? "rail-link rail-link-active" : "rail-link"}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>

              <div className="rail-bottom">
                <div className="rail-helpline-row">
                  <a href="tel:1930" className="rail-helpline-call">
                    <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
                    <span>Dial 1930</span>
                  </a>
                  <span className="rail-helpline-sub">Cyber Helpline</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
