"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Shell } from "@/components/shell";
import { Button } from "@/components/button";
import { InputField } from "@/components/field";
import { IncidentCard, type IncidentItem } from "@/components/incident-card";
import { InviteModal } from "@/components/invite-modal";
import { Plus, LogOut, Search, Image as ImageIcon } from "lucide-react";
import {
  getStoredSession,
  signInCaregiver,
  signUpCaregiver,
  confirmSignUpCaregiver,
  resendConfirmationCode,
  signOutCaregiver,
  signInDemoCaregiver,
  type AuthSession,
} from "@/lib/auth";
import { loadAppConfig } from "@/lib/config";
import { normalizeIncident } from "@/lib/api";
import { loadLocalIncidents, updateLocalIncidentStatus } from "@/lib/standalone";

export default function CaregiverPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isStandaloneAuth, setIsStandaloneAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "confirm">("signin");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "NEW" | "ACKNOWLEDGED" | "RESOLVED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  useEffect(() => {
    const s = getStoredSession();
    if (s) setSession(s);
    loadAppConfig().then((cfg) => {
      setIsStandaloneAuth(!cfg.userPoolClientId);
    });
  }, []);

  useEffect(() => {
    if (!session) return;

    let isCancelled = false;

    const fetchFeed = async () => {
      try {
        const config = await loadAppConfig();
        if (!config.apiUrl) {
          if (!isCancelled) {
            setIncidents(loadLocalIncidents());
            setFeedError(null);
          }
          return;
        }

        const res = await fetch(`${config.apiUrl}/api/caregiver/incidents`, {
          headers: {
            Authorization: `Bearer ${session.token}`,
            Accept: "application/json",
          },
        });

        if (!res.ok) throw new Error("Could not load family alerts.");
        if (!isCancelled) {
          const data = await res.json();
          const rows = Array.isArray(data) ? data : data.incidents || [];
          setIncidents(rows.map((raw: any) => {
            const incident = normalizeIncident(raw);
            return {
              ...incident,
              status: incident.status === "ANALYZING" ? "NEW" : incident.status,
              senior_id: raw.senior_id,
              senior_name: raw.senior_name || raw.senior_id,
              thumbnail_url: raw.thumbnail_url ? new URL(raw.thumbnail_url, config.apiUrl).toString() : undefined,
            };
          }));
          setFeedError(null);
        }
      } catch {
        if (!isCancelled) setFeedError("Family alerts could not be loaded. Check your connection and try again.");
      }
    };

    fetchFeed();
    const timer = setInterval(fetchFeed, 8000);
    return () => {
      isCancelled = true;
      clearInterval(timer);
    };
  }, [session]);

  const counts = useMemo(() => {
    return {
      open: incidents.filter((i) => i.status === "NEW").length,
      ack: incidents.filter((i) => i.status === "ACKNOWLEDGED").length,
      resolved: incidents.filter((i) => i.status === "RESOLVED").length,
    };
  }, [incidents]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = counts.open > 0 ? `(${counts.open}) Caregiver Feed | AskMe` : "Caregiver Feed | AskMe";
    }
  }, [counts.open]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;

    setIsLoggingIn(true);
    setLoginError(null);
    setAuthSuccessMsg(null);

    const res = await signInCaregiver(loginEmail, loginPassword);
    setIsLoggingIn(false);

    if (res.success && res.session) {
      setSession(res.session);
    } else {
      setLoginError(res.error || "Sign in failed. Please verify your credentials.");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;

    setIsLoggingIn(true);
    setLoginError(null);
    setAuthSuccessMsg(null);

    const res = await signUpCaregiver(loginEmail, loginPassword);
    setIsLoggingIn(false);

    if (res.success) {
      if (res.needsConfirmation) {
        setAuthMode("confirm");
        setAuthSuccessMsg(
          res.codeHint
            ? `Account created. Enter verification code ${res.codeHint} below to activate your account.`
            : `A verification code was sent to ${loginEmail.trim()}. Enter it below to activate your account.`
        );
      } else {
        const loginRes = await signInCaregiver(loginEmail, loginPassword);
        if (loginRes.success && loginRes.session) {
          setSession(loginRes.session);
        }
      }
    } else {
      setLoginError(res.error || "Sign up failed. Password must be at least 8 characters with numbers and special symbols.");
    }
  };

  const handleConfirmSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !confirmCode.trim()) return;

    setIsLoggingIn(true);
    setLoginError(null);

    const res = await confirmSignUpCaregiver(loginEmail, confirmCode);
    if (!res.success) {
      setIsLoggingIn(false);
      setLoginError(res.error || "Verification code is invalid or expired.");
      return;
    }

    const loginRes = await signInCaregiver(loginEmail, loginPassword);
    setIsLoggingIn(false);

    if (loginRes.success && loginRes.session) {
      setSession(loginRes.session);
    } else {
      setAuthMode("signin");
      setAuthSuccessMsg("Account verified successfully. Please sign in.");
    }
  };

  const handleResendCode = async () => {
    if (!loginEmail.trim()) return;
    setIsResending(true);
    setLoginError(null);
    const res = await resendConfirmationCode(loginEmail);
    setIsResending(false);
    if (res.success) {
      setAuthSuccessMsg(
        res.codeHint
          ? `Use verification code ${res.codeHint} to activate your account.`
          : `A new code was sent to ${loginEmail.trim()}.`
      );
    } else {
      setLoginError(res.error || "Could not resend code.");
    }
  };

  const handleSignOut = () => {
    signOutCaregiver();
    setSession(null);
    setLoginEmail("");
    setLoginPassword("");
    setConfirmCode("");
    setAuthSuccessMsg(null);
    setLoginError(null);
    setAuthMode("signin");
  };

  const handleUpdateStatus = async (id: string, newStatus: "ACKNOWLEDGED" | "RESOLVED") => {
    if (!session) return;

    try {
      const config = await loadAppConfig();
      if (!config.apiUrl) {
        const updated = updateLocalIncidentStatus(id, newStatus);
        setIncidents(updated);
        setFeedError(null);
        return;
      }

      const res = await fetch(`${config.apiUrl}/api/caregiver/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ incident_id: id, status: newStatus.toLowerCase() }),
      });
      if (!res.ok) throw new Error("Could not update alert status.");
      setIncidents((prev) => prev.map((inc) => (inc.incident_id === id ? { ...inc, status: newStatus } : inc)));
      setFeedError(null);
    } catch {
      setFeedError("That alert could not be updated. Please try again.");
    }
  };

  const filteredIncidents = useMemo(() => {
    return incidents.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const textMatch = (item.hold_off || "").toLowerCase().includes(q);
        const nameMatch = (item.senior_name || "").toLowerCase().includes(q);
        const sigMatch = (item.signals || []).some((s) => s.toLowerCase().includes(q));
        if (!textMatch && !nameMatch && !sigMatch) return false;
      }
      return true;
    });
  }, [incidents, statusFilter, searchQuery]);

  return (
    <Shell activeSection="caregiver">
      <div className="caregiver-layout">
        {!session ? (
          <div className="auth-split">
            <div className="auth-intro">
              <h1>Stay in the loop when a suspicious message arrives.</h1>
              <p className="auth-lede">
                Link your parents&apos; or relatives&apos; phones with a 6-character code. Review flagged alerts, check screenshots together, and mark incidents resolved.
              </p>
              <ul className="auth-points">
                <li>See high-risk alerts for electricity, bank KYC, UPI, or courier scams</li>
                <li>Generate single-use invite codes without installing an app</li>
                <li>No phone numbers or bank credentials are stored</li>
              </ul>
            </div>

            <div className="login-card">
              <div className="login-header">
                <h2 className="login-title">
                  {authMode === "confirm"
                    ? "Verify your account"
                    : authMode === "signup"
                    ? "Create caregiver account"
                    : "Caregiver sign in"}
                </h2>
                <p className="login-sub">
                  {authMode === "confirm"
                    ? "Enter the 6-digit verification code."
                    : authMode === "signup"
                    ? "Register to create family invite codes and track alerts."
                    : "Sign in to review alerts and manage linked family devices."}
                </p>
              </div>

              {authMode !== "confirm" && (
                <div className="auth-tab-bar" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === "signin"}
                    className={`auth-tab-btn ${authMode === "signin" ? "auth-tab-active" : ""}`}
                    onClick={() => {
                      setAuthMode("signin");
                      setLoginError(null);
                      setAuthSuccessMsg(null);
                    }}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === "signup"}
                    className={`auth-tab-btn ${authMode === "signup" ? "auth-tab-active" : ""}`}
                    onClick={() => {
                      setAuthMode("signup");
                      setLoginError(null);
                      setAuthSuccessMsg(null);
                    }}
                  >
                    Create account
                  </button>
                </div>
              )}

              {authSuccessMsg && <p className="auth-success" role="status">{authSuccessMsg}</p>}
              {loginError && <p className="login-error" role="alert">{loginError}</p>}

              {authMode === "confirm" ? (
                <form onSubmit={handleConfirmSignUp} className="login-form">
                  <InputField
                    label="Email address"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled
                  />
                  <InputField
                    label="Verification code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={confirmCode}
                    onChange={(e) => setConfirmCode(e.target.value)}
                    required
                  />
                  <Button type="submit" variant="primary" size="large" fullWidth loading={isLoggingIn}>
                    Confirm and sign in
                  </Button>
                  <div className="auth-footer-actions">
                    <button type="button" className="auth-link-btn" onClick={handleResendCode} disabled={isResending}>
                      {isResending ? "Resending..." : "Resend code"}
                    </button>
                    <span className="auth-dot-sep">·</span>
                    <button type="button" className="auth-link-btn" onClick={() => setAuthMode("signin")}>
                      Back to sign in
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={authMode === "signup" ? handleSignUp : handleLogin} className="login-form">
                  <InputField
                    label="Email address"
                    type="email"
                    placeholder="family@example.in"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                  <InputField
                    label="Password"
                    type="password"
                    placeholder={authMode === "signup" ? "Min 8 chars with numbers and symbols" : "Enter your password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <Button type="submit" variant="primary" size="default" fullWidth loading={isLoggingIn}>
                    {authMode === "signup" ? "Create account" : "Sign in to caregiver feed"}
                  </Button>
                  {isStandaloneAuth && authMode === "signin" && (
                    <>
                      <div className="auth-divider" aria-hidden="true">
                        <span>or</span>
                      </div>
                      <div className="demo-auth-block">
                        <Button
                          type="button"
                          variant="outline"
                          size="default"
                          fullWidth
                          onClick={() => setSession(signInDemoCaregiver())}
                        >
                          Try demo caregiver account
                        </Button>
                        <p className="demo-auth-note">Loads sample Indian family alerts locally without creating an account.</p>
                      </div>
                    </>
                  )}
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            <header className="caregiver-header">
              <div className="caregiver-header-text">
                <h1 className="caregiver-title">
                  Family alerts {counts.open > 0 ? <span className="open-badge">{counts.open} new</span> : null}
                </h1>
                <p className="caregiver-subtitle">Signed in as {session.email}</p>
              </div>

              <div className="caregiver-header-actions">
                <Button variant="primary" size="small" onClick={() => setShowInviteModal(true)}>
                  <Plus size={15} aria-hidden="true" />
                  <span>Create invite</span>
                </Button>
                <Button variant="outline" size="small" onClick={handleSignOut}>
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign out</span>
                </Button>
              </div>
            </header>

            <div className="stats-strip">
              <div className="stat-cell">
                <span>Open alerts</span>
                <strong>{counts.open}</strong>
              </div>
              <div className="stat-cell">
                <span>Acknowledged</span>
                <strong>{counts.ack}</strong>
              </div>
              <div className="stat-cell">
                <span>Resolved</span>
                <strong>{counts.resolved}</strong>
              </div>
            </div>

            <div className="filter-bar">
              <div className="status-tabs" role="tablist">
                {(["ALL", "NEW", "ACKNOWLEDGED", "RESOLVED"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab}
                    className={`tab-btn ${statusFilter === tab ? "tab-active" : ""}`}
                    onClick={() => setStatusFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="search-and-toggles">
                <div className="search-box">
                  <Search size={15} className="search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Search alerts or signals..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                    aria-label="Search incidents"
                  />
                </div>

                <button
                  type="button"
                  className={`thumb-toggle ${showThumbnails ? "thumb-active" : ""}`}
                  onClick={() => setShowThumbnails(!showThumbnails)}
                  aria-label="Toggle screenshot thumbnails"
                >
                  <ImageIcon size={15} />
                  <span>Thumbnails</span>
                </button>
              </div>
            </div>

            {feedError ? <p className="feed-error" role="status">{feedError}</p> : null}
            <div className="incidents-feed">
              {filteredIncidents.length === 0 ? (
                <div className="empty-feed">
                  <p className="empty-title">No alerts match this filter.</p>
                  <p className="empty-sub">When your linked family members check suspicious messages, flagged alerts appear here.</p>
                </div>
              ) : (
                filteredIncidents.map((inc) => (
                  <IncidentCard
                    key={inc.incident_id}
                    incident={inc}
                    onUpdateStatus={handleUpdateStatus}
                    showThumbnails={showThumbnails}
                  />
                ))
              )}
            </div>

            {showInviteModal && (
              <InviteModal token={session.token} onClose={() => setShowInviteModal(false)} />
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .caregiver-layout {
          display: flex;
          flex-direction: column;
          gap: 24px;
          max-width: 1120px;
          margin: 4px auto 0;
          width: 100%;
        }

        .page-kicker {
          margin: 0 0 8px;
          color: var(--text-muted);
          font: 600 11px/1 var(--font-mono);
          letter-spacing: 0.12em;
        }

        .auth-split {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(340px, 440px);
          gap: clamp(28px, 5vw, 64px);
          align-items: start;
          padding-top: 12px;
        }

        .auth-intro {
          min-width: 0;
        }

        .auth-intro h1 {
          margin: 0 0 12px;
          font-size: clamp(24px, 3.2vw, 38px);
          line-height: 1.12;
          letter-spacing: -0.025em;
          font-weight: 650;
          color: var(--text-main);
          overflow-wrap: anywhere;
        }

        .auth-lede {
          font-size: 15px;
          line-height: 1.55;
          color: var(--text-muted);
          max-width: 480px;
        }

        .auth-points {
          margin-top: 22px;
          list-style: none;
          border-top: 1px solid var(--border-light);
        }

        .auth-points li {
          padding: 12px 0;
          border-bottom: 1px solid var(--border-light);
          font-size: 14px;
          color: var(--text-main);
        }

        .login-card {
          width: 100%;
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 26px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .login-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .login-title {
          font-size: 20px;
          font-weight: 640;
          letter-spacing: -0.02em;
          color: var(--text-main);
        }

        .login-sub {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.45;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .login-error {
          color: var(--color-danger);
          font-size: 13px;
          font-weight: 600;
        }

        .auth-tab-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          padding: 3px;
          border: 1px solid var(--border-light);
          border-radius: 8px;
          background: var(--bg-page);
          gap: 3px;
        }

        .auth-tab-btn {
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: var(--text-muted);
          padding: 8px 12px;
          font-size: 13.5px;
          font-weight: 560;
          cursor: pointer;
          transition: color 140ms ease, background 140ms ease;
        }

        .auth-tab-btn:hover {
          color: var(--text-main);
        }

        .auth-tab-active {
          background: var(--bg-muted);
          color: var(--text-main);
          font-weight: 620;
        }

        .auth-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--text-subtle);
          font-size: 12px;
          margin: 2px 0;
        }

        .auth-divider::before,
        .auth-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: var(--border-light);
        }

        .demo-auth-block {
          display: grid;
          gap: 7px;
        }

        .demo-auth-note {
          margin: 0;
          text-align: center;
          font-size: 12px;
          color: var(--text-muted);
        }

        .auth-success {
          background: var(--safe-bg);
          border: 1px solid var(--safe-border);
          color: var(--safe-title);
          padding: 10px 12px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          line-height: 1.45;
        }

        .auth-footer-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 4px;
        }

        .auth-toggle-note {
          text-align: center;
          color: var(--text-muted);
          font-size: 13px;
          margin-top: 2px;
        }

        .auth-link-btn {
          background: none;
          border: none;
          color: var(--link-color);
          font-size: inherit;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .auth-dot-sep {
          color: var(--text-subtle);
        }

        .caregiver-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          border-bottom: 1px solid var(--border-light);
          padding-bottom: 18px;
        }

        .caregiver-title {
          font-size: clamp(24px, 3vw, 32px);
          font-weight: 650;
          letter-spacing: -0.025em;
          color: var(--text-main);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .open-badge {
          font: 600 12px var(--font-mono);
          background-color: var(--danger-bg);
          color: var(--danger-title);
          padding: 3px 8px;
          border-radius: 5px;
          border: 1px solid var(--color-danger-border);
        }

        .caregiver-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .caregiver-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .stats-strip {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          overflow: hidden;
        }

        .stat-cell {
          padding: 14px 18px;
          border-right: 1px solid var(--border-light);
          display: grid;
          gap: 4px;
        }

        .stat-cell:last-child {
          border-right: 0;
        }

        .stat-cell span {
          font-size: 12.5px;
          font-weight: 550;
          color: var(--text-muted);
        }

        .stat-cell strong {
          font-size: 22px;
          font-weight: 650;
          color: var(--text-main);
        }

        .filter-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .status-tabs {
          display: inline-flex;
          background: var(--chrome-bg);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          overflow: hidden;
        }

        .tab-btn {
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 600;
          border: 0;
          border-right: 1px solid var(--border-light);
          background: transparent;
          color: var(--text-muted);
          cursor: pointer;
          transition: color 140ms ease, background-color 140ms ease;
        }

        .tab-btn:last-child {
          border-right: 0;
        }

        .tab-btn:hover {
          color: var(--text-main);
        }

        .tab-active {
          background-color: var(--gallery-card);
          color: var(--text-main);
        }

        .search-and-toggles {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--gallery-card);
          border: 1px solid var(--border-light);
          padding: 0 12px;
          min-height: 38px;
          border-radius: var(--radius-sm);
        }

        .search-icon {
          color: var(--text-muted);
        }

        .search-input {
          border: none;
          outline: none;
          font-size: 13px;
          color: var(--text-main);
          background: transparent;
          width: 200px;
        }

        .thumb-toggle {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0 12px;
          min-height: 38px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-light);
          background-color: var(--gallery-card);
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 560;
          cursor: pointer;
        }

        .thumb-toggle:hover {
          color: var(--text-main);
        }

        .thumb-active {
          border-color: var(--link-color);
          color: var(--link-color);
        }

        .incidents-feed {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .feed-error {
          color: var(--color-danger);
          font-size: 13px;
        }

        .empty-feed {
          background-color: var(--gallery-card);
          border: 1px dashed var(--border-medium);
          border-radius: var(--radius-md);
          padding: 40px 24px;
          text-align: center;
        }

        .empty-title {
          font-size: 16px;
          font-weight: 640;
          color: var(--text-main);
          margin-bottom: 6px;
        }

        .empty-sub {
          font-size: 14px;
          color: var(--text-muted);
        }

        @media (max-width: 860px) {
          .auth-split {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 600px) {
          .caregiver-header {
            flex-direction: column;
            align-items: stretch;
          }
          .caregiver-header-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
          .stats-strip {
            grid-template-columns: 1fr;
          }
          .stat-cell {
            border-right: 0;
            border-bottom: 1px solid var(--border-light);
          }
          .stat-cell:last-child {
            border-bottom: 0;
          }
          .filter-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .status-tabs {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            width: 100%;
          }
          .tab-btn {
            padding: 10px 4px;
            text-align: center;
          }
          .search-box {
            width: 100%;
          }
          .search-input {
            width: 100%;
          }
        }
      `}</style>
    </Shell>
  );
}
