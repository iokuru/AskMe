import type { IncidentResult } from "./api";
import type { IncidentItem } from "@/components/incident-card";
import { analyzeMessageLocally } from "./analyzer";

const INCIDENTS_KEY = "askme_local_incidents";
const INVITES_KEY = "askme_local_invites";
const LINKS_KEY = "askme_local_links";
const ACCOUNTS_KEY = "askme_caregiver_accounts";

interface LocalInvite {
  code: string;
  senior_name: string;
  created_at: string;
  used: boolean;
}

interface LocalAccount {
  email: string;
  password: string;
  verified: boolean;
  code: string;
}

function getSeedIncidents(): IncidentItem[] {
  const now = Date.now();
  return [
    {
      incident_id: "inc-sample-delivery",
      senior_id: "device-family-home",
      senior_name: "Papa (Phone)",
      status: "NEW",
      severity: "HIGH",
      signals: [
        "threatens immediate electricity, power, or utility disconnection",
        "demands immediate action or threatens quick consequences",
      ],
      hold_off: "Do not make immediate card payments over the phone or buy gift cards to stop shutoffs.",
      safe_alternative:
        "Check your electricity bill online or call the customer care number printed on your paper bill.",
      created_at: new Date(now - 24 * 60 * 1000).toISOString(),
    },
    {
      incident_id: "inc-sample-bank",
      senior_id: "device-family-home",
      senior_name: "Maa (Phone)",
      status: "ACKNOWLEDGED",
      severity: "HIGH",
      signals: [
        "demands immediate KYC, PAN, or Aadhaar update with threat of deactivation",
        "uses an imitation domain or suspicious website extension",
      ],
      hold_off: "Do not tap message links, transfer money, or share any card PINs or passwords.",
      safe_alternative: "Verify inside your bank's official app or call the toll-free number on your debit card.",
      created_at: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export function loadLocalIncidents(): IncidentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INCIDENTS_KEY);
    if (!raw) {
      const seeds = getSeedIncidents();
      localStorage.setItem(INCIDENTS_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalIncident(
  result: IncidentResult,
  seniorId?: string,
  thumbnailUrl?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const list = loadLocalIncidents();
    const linked = getLinkedSeniorName();
    const item: IncidentItem = {
      incident_id: result.incident_id,
      senior_id: seniorId || "this-device",
      senior_name: linked || "Checked on this device",
      status: "NEW",
      severity: result.severity,
      signals: result.signals,
      hold_off: result.hold_off,
      safe_alternative: result.safe_alternative,
      created_at: result.created_at || new Date().toISOString(),
      thumbnail_url: thumbnailUrl,
    };
    const next = [item, ...list.filter((x) => x.incident_id !== item.incident_id)].slice(0, 50);
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(next));
    localStorage.setItem(`askme_inc_${result.incident_id}`, JSON.stringify(result));
  } catch {
  }
}

export function getLocalIncidentResult(id: string): IncidentResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`askme_inc_${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function runStandaloneCheck(
  text: string,
  country: string,
  seniorId?: string,
  thumbnailUrl?: string
): IncidentResult {
  const result = analyzeMessageLocally(text, country);
  saveLocalIncident(result, seniorId, thumbnailUrl);
  return result;
}

export function updateLocalIncidentStatus(
  id: string,
  status: "ACKNOWLEDGED" | "RESOLVED"
): IncidentItem[] {
  const list = loadLocalIncidents();
  const next = list.map((inc) =>
    inc.incident_id === id ? { ...inc, status } : inc
  );
  try {
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(next));
  } catch {
  }
  return next;
}

export function createLocalInvite(seniorName?: string): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  try {
    const raw = localStorage.getItem(INVITES_KEY);
    const list: LocalInvite[] = raw ? JSON.parse(raw) : [];
    list.unshift({
      code,
      senior_name: seniorName?.trim() || "Family member",
      created_at: new Date().toISOString(),
      used: false,
    });
    localStorage.setItem(INVITES_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
  }
  return code;
}

export function redeemLocalInvite(code: string): { success: boolean; message?: string } {
  const clean = code.trim().toUpperCase();
  if (clean.length < 4) {
    return { success: false, message: "Enter the 6-character invite code." };
  }
  try {
    const raw = localStorage.getItem(INVITES_KEY);
    const list: LocalInvite[] = raw ? JSON.parse(raw) : [];
    const match = list.find((inv) => inv.code === clean && !inv.used);
    if (match) {
      match.used = true;
      localStorage.setItem(INVITES_KEY, JSON.stringify(list));
      localStorage.setItem(LINKS_KEY, match.senior_name);
      return { success: true };
    }
  } catch {
  }
  return { success: false, message: "Invalid or expired invite code. Generate a code in the Caregiver Portal first." };
}

export function getLinkedSeniorName(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(LINKS_KEY);
  } catch {
    return null;
  }
}

export function getLocalAccounts(): LocalAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function registerLocalCaregiver(email: string, password: string): { code: string; error?: string } {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) {
    return { code: "", error: "Enter a valid email address." };
  }
  if (password.length < 8) {
    return { code: "", error: "Password must be at least 8 characters long." };
  }
  const accounts = getLocalAccounts();
  if (accounts.some((a) => a.email === normalized)) {
    return { code: "", error: "An account with this email already exists." };
  }
  const code = "482910";
  accounts.push({ email: normalized, password, verified: false, code });
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
  }
  return { code };
}

export function confirmLocalCaregiver(email: string, code: string): { success: boolean; error?: string } {
  const normalized = email.trim().toLowerCase();
  const accounts = getLocalAccounts();
  const idx = accounts.findIndex((a) => a.email === normalized);
  if (idx === -1) {
    return { success: false, error: "Account not found." };
  }
  if (accounts[idx].code !== code.trim()) {
    return { success: false, error: "Verification code is incorrect." };
  }
  accounts[idx].verified = true;
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
  }
  return { success: true };
}

export function verifyLocalSignIn(email: string, password: string): { success: boolean; error?: string } {
  const normalized = email.trim().toLowerCase();
  const accounts = getLocalAccounts();
  const found = accounts.find((a) => a.email === normalized);
  if (!found) {
    return { success: false, error: "No account found for that email. Create an account or use the demo login." };
  }
  if (found.password !== password) {
    return { success: false, error: "Incorrect password." };
  }
  if (!found.verified) {
    return { success: false, error: "Please verify your account first." };
  }
  return { success: true };
}
