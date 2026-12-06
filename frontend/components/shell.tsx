"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LifeBuoy,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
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

  const isSenior = activeSection === "senior";
  const isDirectory = activeSection === "directory";
  const isRecovery = activeSection === "recovery";
  const isCaregiver = activeSection === "caregiver";

  const topbarLabel = isSenior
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

  const navItems = [
    { href: "/check", label: "Message check", active: isSenior, Icon: MessageSquareText },
    { href: "/directory", label: "Official contacts", active: isDirectory, Icon: ShieldCheck },
    { href: "/recovery", label: "If you clicked", active: isRecovery, Icon: LifeBuoy },
    { href: "/caregiver", label: "For family", active: isCaregiver, Icon: UsersRound },
  ];

  return (
    <div className={`app-shell ${collapsed ? "app-shell-collapsed" : ""}`}>
      <aside className="app-rail">
        <div className="rail-top">
          <Link href="/" className="rail-brand" title="AskMe Home">
            <BrandMark size={21} />
            {!collapsed && <span>AskMe</span>}
          </Link>
          <button
            type="button"
            className="rail-collapse-btn"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="rail-nav" aria-label="Main navigation">
          {!collapsed && <h2 className="rail-heading">Workspace</h2>}
          {navItems.map(({ href, label, active, Icon }) => (
            <Link
              key={href}
              href={href}
              className={active ? "rail-link rail-link-active" : "rail-link"}
              aria-current={active ? "page" : undefined}
              aria-label={label}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        {!collapsed && (
          <div className="rail-bottom">
            <p>Need another pair of eyes?</p>
            <Link href={isSenior ? "/caregiver" : "/check"} className="rail-help-link">
              {isSenior ? "Open the family space" : "Open message check"}
            </Link>
          </div>
        )}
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
              <Menu size={18} aria-hidden="true" />
            </button>
            <Link href="/" className="mobile-brand">
              <BrandMark size={19} />
              <span>AskMe</span>
            </Link>
            {topbarLabel ? <div className="topbar-title">{topbarLabel}</div> : null}
          </div>

          <div className="topbar-controls">
            <Link href={isCaregiver ? "/check" : "/caregiver"} className="topbar-portal-link">
              <UsersRound size={15} aria-hidden="true" />
              <span>{isCaregiver ? "Message check" : "Caregiver portal"}</span>
            </Link>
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
                <BrandMark size={21} />
                <span>AskMe</span>
              </Link>
              <button
                type="button"
                className="mobile-close-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="rail-nav" aria-label="Mobile navigation">
              {navItems.map(({ href, label, active, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={active ? "rail-link rail-link-active" : "rail-link"}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            <div className="rail-bottom">
              <p>Need another pair of eyes?</p>
              <Link
                href={isSenior ? "/caregiver" : "/check"}
                className="rail-help-link"
                onClick={() => setMobileOpen(false)}
              >
                {isSenior ? "Open the family space" : "Open message check"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
