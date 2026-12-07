export interface DirectoryEntry {
  id: string;
  name: string;
  category: "Cyber Crime" | "Banks & UPI" | "Government" | "Delivery & Utilities";
  phone?: string;
  website: string;
  domain: string;
  note: string;
}

export const OFFICIAL_INDIA_DIRECTORY: DirectoryEntry[] = [
  {
    id: "cyber-1930",
    name: "National Cyber Crime Helpline",
    category: "Cyber Crime",
    phone: "1930",
    website: "https://cybercrime.gov.in",
    domain: "cybercrime.gov.in",
    note: "Call immediately after any online payment fraud to request an account freeze.",
  },
  {
    id: "chakshu",
    name: "Sanchar Saathi (Chakshu / CEIR)",
    category: "Cyber Crime",
    website: "https://sancharsaathi.gov.in",
    domain: "sancharsaathi.gov.in",
    note: "Report scam calls, WhatsApp threats, suspicious SMS headers, or block a lost phone.",
  },
  {
    id: "npci-upi",
    name: "NPCI UPI Dispute Redressal",
    category: "Banks & UPI",
    website: "https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism",
    domain: "npci.org.in",
    note: "Official escalation portal if a wrong or fraudulent UPI transaction was debited.",
  },
  {
    id: "sbi",
    name: "State Bank of India (SBI)",
    category: "Banks & UPI",
    phone: "1800 1234",
    website: "https://sbi.co.in",
    domain: "sbi.co.in",
    note: "Also accessible via 1800 2100. Use YONO SBI only; never install KYC .apk files.",
  },
  {
    id: "hdfc",
    name: "HDFC Bank",
    category: "Banks & UPI",
    phone: "1800 1600",
    website: "https://www.hdfcbank.com",
    domain: "hdfcbank.com",
    note: "Unified 24x7 toll-free banking and card-blocking helpline (also 1800 2600).",
  },
  {
    id: "icici",
    name: "ICICI Bank",
    category: "Banks & UPI",
    phone: "1800 1080",
    website: "https://www.icicibank.com",
    domain: "icicibank.com",
    note: "Call directly to block cards or report suspicious debit alerts.",
  },
  {
    id: "axis",
    name: "Axis Bank",
    category: "Banks & UPI",
    phone: "1800 419 5959",
    website: "https://www.axisbank.com",
    domain: "axisbank.com",
    note: "Official toll-free support for banking, cards, and netbanking locks.",
  },
  {
    id: "uidai",
    name: "UIDAI (Aadhaar)",
    category: "Government",
    phone: "1947",
    website: "https://uidai.gov.in",
    domain: "uidai.gov.in",
    note: "Check Aadhaar update history or lock biometrics on myaadhaar.uidai.gov.in.",
  },
  {
    id: "incometax",
    name: "Income Tax e-Filing",
    category: "Government",
    phone: "1800 103 0025",
    website: "https://www.incometax.gov.in",
    domain: "incometax.gov.in",
    note: "Verify any refund or tax notice directly on the official portal.",
  },
  {
    id: "parivahan",
    name: "Parivahan e-Challan",
    category: "Government",
    website: "https://echallan.parivahan.gov.in",
    domain: "parivahan.gov.in",
    note: "Check real traffic challans here. Police never send WhatsApp .apk challan files.",
  },
  {
    id: "indiapost",
    name: "India Post",
    category: "Delivery & Utilities",
    phone: "1800 266 6868",
    website: "https://www.indiapost.gov.in",
    domain: "indiapost.gov.in",
    note: "Track speed post and parcels directly. India Post does not collect fees via short links.",
  },
  {
    id: "rbi-sachet",
    name: "RBI Sachet Portal",
    category: "Banks & UPI",
    website: "https://sachet.rbi.org.in",
    domain: "rbi.org.in",
    note: "Check whether an investment or loan app is registered, or report illegal schemes.",
  },
  {
    id: "consumer-helpline",
    name: "National Consumer Helpline (NCH)",
    category: "Government",
    phone: "1915",
    website: "https://consumerhelpline.gov.in",
    domain: "consumerhelpline.gov.in",
    note: "Report fake e-commerce delivery portals, billing disputes, or misleading services.",
  },
  {
    id: "bescom",
    name: "BESCOM (Bengaluru Electricity)",
    category: "Delivery & Utilities",
    phone: "1912",
    website: "https://bescom.karnataka.gov.in",
    domain: "bescom.karnataka.gov.in",
    note: "Verify electricity bills via official BESCOM portal; never call 10-digit mobile numbers from SMS.",
  },
  {
    id: "epfo",
    name: "EPFO (Provident Fund)",
    category: "Government",
    phone: "1800 118 005",
    website: "https://www.epfindia.gov.in",
    domain: "epfindia.gov.in",
    note: "Check PF balance and KYC status on the official epfindia.gov.in UAN portal only.",
  },
  {
    id: "irctc",
    name: "IRCTC Railway Support",
    category: "Delivery & Utilities",
    phone: "14646",
    website: "https://www.irctc.co.in",
    domain: "irctc.co.in",
    note: "Official ticket refund and complaint support; never share card PINs for refund processing.",
  },
];

const VERIFIED_DOMAINS = [
  "cybercrime.gov.in",
  "sancharsaathi.gov.in",
  "consumerhelpline.gov.in",
  "npci.org.in",
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "kotak.com",
  "uidai.gov.in",
  "incometax.gov.in",
  "parivahan.gov.in",
  "indiapost.gov.in",
  "epfindia.gov.in",
  "irctc.co.in",
  "rbi.org.in",
  "phonepe.com",
  "paytm.com",
  "bescom.org",
  "bescom.karnataka.gov.in",
  "mahadiscom.in",
  "tatapower.com",
  "gov.in",
  "nic.in",
];

const SHORTENER_HOSTS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "ow.ly",
  "buff.ly",
  "rebrand.ly",
]);

const KNOWN_UPI_HANDLES = new Set([
  "okicici",
  "oksbi",
  "okhdfcbank",
  "okaxis",
  "ybl",
  "ibl",
  "axl",
  "paytm",
  "ptyes",
  "ptsbi",
  "ptaxis",
  "pthdfc",
  "apl",
  "pingpay",
  "upi",
  "sbi",
  "icici",
  "hdfcbank",
  "axisbank",
]);

const SUSPICIOUS_TLD_REGEX = /\.(xyz|top|tk|ml|ga|cf|click|loan|work|buzz|club|online)$/i;
const BANK_LOOKALIKE_REGEX =
  /(sbi|hdfc|icici|axis|kotak|phonepe|paytm|gpay|indpost|indiapost|echallan|aadhaar|uidai|bescom|msedcl|trai|cbi|kyc|reward|cashback)/i;

export interface LinkInspection {
  kind: "empty" | "apk" | "upi" | "url" | "phone" | "unknown";
  verdict: "SAFE" | "CAUTION" | "DANGER";
  headline: string;
  explanation: string;
  nextStep: string;
  extractedTarget?: string;
}

function matchesVerifiedDomain(hostname: string): string | null {
  const clean = hostname.toLowerCase().replace(/^www\./, "");
  for (const domain of VERIFIED_DOMAINS) {
    if (clean === domain || clean.endsWith(`.${domain}`)) {
      return domain;
    }
  }
  return null;
}

function extractInspectorCandidate(raw: string): string {
  const apkMatch = raw.match(/\S+\.apk(?:\?\S*)?/i);
  if (apkMatch) return apkMatch[0];

  const intentMatch = raw.match(/(?:upi|tez|phonepe|paytmmp):\/\/\S+/i);
  if (intentMatch) return intentMatch[0];

  const urlMatch = raw.match(/https?:\/\/\S+/i);
  if (urlMatch) return urlMatch[0];

  const domainMatch = raw.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/i);
  if (domainMatch) return domainMatch[0];

  const upiIdMatch = raw.match(/[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+/);
  if (upiIdMatch) return upiIdMatch[0];

  return raw;
}

export function inspectLinkOrHandle(rawInput: string): LinkInspection {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      kind: "empty",
      verdict: "CAUTION",
      headline: "Paste a link, UPI ID, or helpline number",
      explanation: "Check any website address, .apk filename, UPI handle, or phone number before calling or paying.",
      nextStep: "Try pasting a link like bit.ly/indpost-pkg, KYC_Update.apk, or an official domain.",
    };
  }

  const input = trimmed.includes(" ") ? extractInspectorCandidate(trimmed) : trimmed;

  if (/\.apk(\?|$|#|\b)/i.test(input)) {
    return {
      kind: "apk",
      verdict: "DANGER",
      headline: "Do not install .apk files from messages",
      explanation:
        "Indian banks, RTO e-Challan, and telecom operators never send Android installer (.apk) files over WhatsApp or SMS. These apps read your SMS OTPs in the background.",
      nextStep: "Delete the file without opening it. If already installed, turn on Airplane Mode and use the Recovery guide.",
      extractedTarget: input,
    };
  }

  if (/^(upi|tez|phonepe|paytmmp):\/\/(upi\/)?pay/i.test(input)) {
    let payee = "unknown payee";
    let amount = "";
    try {
      const normalized = input.replace(/^(upi|tez|phonepe|paytmmp):\/\//i, "https://upi.local/");
      const parsed = new URL(normalized);
      payee = parsed.searchParams.get("pa") || payee;
      const amt = parsed.searchParams.get("am");
      if (amt) amount = ` of Rs ${amt}`;
    } catch {
      // keep defaults
    }

    return {
      kind: "upi",
      verdict: "DANGER",
      headline: `UPI payment request${amount}: sends money OUT`,
      explanation: `A payment link or QR code only pulls money out of your bank account to "${payee}". You never open a payment link or enter a UPI PIN to receive cashback or refunds.`,
      nextStep: "Cancel the request if you expected to receive money instead of paying.",
      extractedTarget: payee,
    };
  }

  if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(input) && !input.includes("/")) {
    const [, rawHandle = ""] = input.split("@");
    const handle = rawHandle.toLowerCase();
    const isKnownHandle = KNOWN_UPI_HANDLES.has(handle);

    return {
      kind: "upi",
      verdict: isKnownHandle ? "CAUTION" : "DANGER",
      headline: isKnownHandle
        ? `Valid UPI ID format (@${handle}), but check before paying`
        : `Unrecognized UPI handle (@${handle})`,
      explanation: isKnownHandle
        ? `The suffix @${handle} belongs to a standard UPI payment app, though scammers also hold real UPI IDs under fake business names. Never enter your UPI PIN if someone claims you are receiving money.`
        : "This does not match common Indian bank/PSP UPI handles. Verify the recipient name inside your UPI app before approving.",
      nextStep: "Confirm the verified receiver name shown inside PhonePe, Google Pay, or BHIM before entering your PIN.",
      extractedTarget: input,
    };
  }

  const digitsOnly = input.replace(/[\s\-()+]/g, "");
  if (/^\d{4,13}$/.test(digitsOnly)) {
    const officialMatch = OFFICIAL_INDIA_DIRECTORY.find(
      (entry) => entry.phone && entry.phone.replace(/\s+/g, "") === digitsOnly
    );
    if (officialMatch) {
      return {
        kind: "phone",
        verdict: "SAFE",
        headline: `Matches official helpline: ${officialMatch.name}`,
        explanation: officialMatch.note,
        nextStep: `Dial ${officialMatch.phone} directly from your phone dialer.`,
        extractedTarget: officialMatch.phone,
      };
    }

    if (/^(91)?[6-9]\d{9}$/.test(digitsOnly)) {
      return {
        kind: "phone",
        verdict: "DANGER",
        headline: "Personal 10-digit mobile number (not an official support line)",
        explanation:
          "Electricity boards (BESCOM, MSEDCL), banks, and courier offices do not ask customers to call personal 10-digit mobile numbers to stop shutoffs or update KYC.",
        nextStep: "Look up the official toll-free number in the directory below before calling back.",
        extractedTarget: input,
      };
    }
  }

  let hostname = "";
  let isInsecureHttp = false;
  let hasEmbeddedAtSpoof = false;
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    isInsecureHttp = /^http:\/\//i.test(input);
    const parsed = new URL(withProto);
    hostname = parsed.hostname.toLowerCase();
    hasEmbeddedAtSpoof = Boolean(parsed.username || parsed.password);
  } catch {
    hostname = "";
  }

  if (hostname && hostname.includes(".")) {
    if (hasEmbeddedAtSpoof) {
      return {
        kind: "url",
        verdict: "DANGER",
        headline: `Deceptive '@' address redirects to ${hostname}`,
        explanation:
          "Putting a trusted name before '@' hides the real website that follows '@'. Your browser actually opens the address on the right side.",
        nextStep: "Do not tap URLs containing '@' symbols. Type the official website manually.",
        extractedTarget: hostname,
      };
    }

    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) {
      return {
        kind: "url",
        verdict: "DANGER",
        headline: `Raw IP website address (${hostname})`,
        explanation:
          "Genuine Indian banks, courier services, and government portals always use official domain names, never raw numeric IP addresses.",
        nextStep: "Avoid opening direct IP links sent by SMS or WhatsApp.",
        extractedTarget: hostname,
      };
    }

    if (hostname.includes("xn--")) {
      return {
        kind: "url",
        verdict: "DANGER",
        headline: `Lookalike encoded domain (${hostname})`,
        explanation:
          "Domains starting with xn-- use lookalike characters to mimic familiar brand names visually.",
        nextStep: "Open the verified domain directly from the official directory below.",
        extractedTarget: hostname,
      };
    }
    if (SHORTENER_HOSTS.has(hostname)) {
      return {
        kind: "url",
        verdict: "DANGER",
        headline: `Hidden destination via short link (${hostname})`,
        explanation:
          "Scam texts use link shorteners like bit.ly or tinyurl to disguise fake bank or courier pages. Real Indian banks and India Post do not ask for urgent KYC or fee payments via shortened URLs.",
        nextStep: "Do not tap shortened payment or KYC links. Visit the official website directly from the directory below.",
        extractedTarget: hostname,
      };
    }

    const verified = matchesVerifiedDomain(hostname);
    if (verified) {
      return {
        kind: "url",
        verdict: isInsecureHttp ? "CAUTION" : "SAFE",
        headline: isInsecureHttp
          ? `Known domain (${verified}), but link uses unencrypted HTTP`
          : `Verified official domain (${verified})`,
        explanation: isInsecureHttp
          ? "The website host matches an official domain, but type https:// directly in your browser rather than following an unencrypted link."
          : "This host ends on a known Indian government, bank, or utility domain. Always check the full address bar in your browser before signing in.",
        nextStep: `Type https://${verified} manually or open it from the verified directory below.`,
        extractedTarget: hostname,
      };
    }

    const suspiciousTld = SUSPICIOUS_TLD_REGEX.test(hostname);
    const lookalikeBrand = BANK_LOOKALIKE_REGEX.test(hostname);
    if (suspiciousTld || lookalikeBrand) {
      return {
        kind: "url",
        verdict: "DANGER",
        headline: `Unverified lookalike or risky domain (${hostname})`,
        explanation: lookalikeBrand
          ? `This address contains an Indian bank or agency name inside an unverified domain (${hostname}), a common phishing trick.`
          : `The extension on ${hostname} is frequently used for disposable scam websites.`,
        nextStep: "Do not enter passwords, card details, or Aadhaar numbers here. Use the verified domain from the directory below.",
        extractedTarget: hostname,
      };
    }

    return {
      kind: "url",
      verdict: "CAUTION",
      headline: `Unlisted website (${hostname}): check carefully`,
      explanation:
        "This domain is not in our verified Indian bank/government list. Check for spelling tricks and never enter OTPs or UPI PINs from an SMS link.",
      nextStep: "Search for the official website in the directory below if it claims to be a bank, courier, or power board.",
      extractedTarget: hostname,
    };
  }

  return {
    kind: "unknown",
    verdict: "CAUTION",
    headline: "Could not recognize a URL, UPI ID, or number",
    explanation: "If this is part of a full SMS or WhatsApp message, paste the whole text in Message check instead.",
    nextStep: "Open Message check to inspect full sentences for scam patterns.",
  };
}

export type RecoveryScenarioId =
  | "upi-paid"
  | "shared-otp"
  | "installed-apk"
  | "remote-app"
  | "shared-id";

export interface RecoveryScenario {
  id: RecoveryScenarioId;
  label: string;
  urgencyNote: string;
  steps: {
    id: string;
    title: string;
    detail: string;
  }[];
}

export const RECOVERY_SCENARIOS: RecoveryScenario[] = [
  {
    id: "upi-paid",
    label: "Sent money via UPI or card",
    urgencyNote: "Act within the first 1-2 hours (Golden Hour) so 1930 can freeze funds before withdrawal.",
    steps: [
      {
        id: "call-1930",
        title: "Dial 1930 immediately",
        detail: "Keep your 12-digit UPI UTR number, transaction time, amount, and bank name ready when calling.",
      },
      {
        id: "cybercrime-portal",
        title: "File a complaint on cybercrime.gov.in",
        detail: "Upload screenshots of the payment receipt, SMS/chat, and scammer phone number or UPI ID.",
      },
      {
        id: "bank-freeze",
        title: "Call your bank helpline to block the card or account",
        detail: "Request a transaction dispute / chargeback reference number and confirm no auto-debit is active.",
      },
      {
        id: "npci-dispute",
        title: "Raise a UPI dispute inside your app or on npci.org.in",
        detail: "Use the official UPI Dispute Redressal form if the transaction shows debited to a fraud merchant.",
      },
    ],
  },
  {
    id: "shared-otp",
    label: "Shared an OTP or bank PIN",
    urgencyNote: "Change PINs and alert your bank immediately before more debits go through.",
    steps: [
      {
        id: "bank-block",
        title: "Freeze debit/credit cards and netbanking right now",
        detail: "Use your bank mobile app toggle or toll-free card block helpline from the Official Directory.",
      },
      {
        id: "reset-pins",
        title: "Reset your UPI PIN and banking passwords",
        detail: "Change both login passwords and UPI MPIN immediately, avoiding reused dates or sequences.",
      },
      {
        id: "check-statement",
        title: "Check recent transactions and call 1930 if money moved",
        detail: "Any unauthorized debit should be logged immediately on 1930 and cybercrime.gov.in.",
      },
    ],
  },
  {
    id: "installed-apk",
    label: "Installed a .apk file from WhatsApp or SMS",
    urgencyNote: "Cut internet and mobile network first so the fake app cannot forward incoming OTPs.",
    steps: [
      {
        id: "airplane-mode",
        title: "Switch on Airplane Mode right away",
        detail: "Turning off Wi-Fi and mobile data stops malicious apps from reading and forwarding your bank OTPs.",
      },
      {
        id: "uninstall-apk",
        title: "Uninstall the unknown app in Phone Settings",
        detail: "Open Settings -> Apps -> sort by recently installed and remove unfamiliar KYC, Challan, or Support apps.",
      },
      {
        id: "reset-other-phone",
        title: "Call your bank and change PINs from another family phone",
        detail: "Temporarily freeze netbanking/cards until you confirm the device is clean or factory reset.",
      },
    ],
  },
  {
    id: "remote-app",
    label: "Gave screen access (AnyDesk / TeamViewer)",
    urgencyNote: "Disconnect the app before changing any password so callers cannot watch your screen.",
    steps: [
      {
        id: "end-session",
        title: "Disconnect Wi-Fi / mobile data and uninstall the remote app",
        detail: "Close AnyDesk, TeamViewer, or QuickSupport completely before unlocking any banking app.",
      },
      {
        id: "change-creds",
        title: "Change banking passwords and UPI PIN from a clean device",
        detail: "Assume anything typed while screen sharing was active may have been visible.",
      },
      {
        id: "alert-bank-1930",
        title: "Call your bank and report on 1930 if any transfer occurred",
        detail: "Ask your bank to check whether a new beneficiary or SIM change request was initiated.",
      },
    ],
  },
  {
    id: "shared-id",
    label: "Shared Aadhaar, PAN, or photos",
    urgencyNote: "Lock Aadhaar biometrics and watch credit reports for unauthorized loans.",
    steps: [
      {
        id: "lock-aadhaar",
        title: "Lock your Aadhaar biometrics on myaadhaar.uidai.gov.in",
        detail: "Biometric lock prevents fingerprint or iris misuse while letting you unlock temporarily when needed.",
      },
      {
        id: "report-chakshu",
        title: "Report the scam number on Sanchar Saathi Chakshu",
        detail: "Visit sancharsaathi.gov.in to flag impersonation calls or misuse of identity documents.",
      },
      {
        id: "check-credit",
        title: "Monitor bank alerts and check your credit report later this month",
        detail: "Watch for unfamiliar loan inquiries tied to your PAN and dispute any unknown entries.",
      },
    ],
  },
];

export interface DomainAgeLookupResult {
  status: "established" | "new" | "unlisted" | "unavailable" | "error";
  domain: string;
  registeredOn?: string;
  ageDays?: number;
  registrar?: string;
  message: string;
}

const MULTI_PART_TLDS = new Set([
  "co.in",
  "gov.in",
  "nic.in",
  "ac.in",
  "org.in",
  "net.in",
  "gen.in",
  "res.in",
  "edu.in",
  "co.uk",
  "org.uk",
  "com.au",
  "co.jp",
]);

export function extractRegistrableDomain(rawHost: string): string | null {
  const cleaned = rawHost.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split(":")[0].replace(/^\.+|\.+$/g, "");
  if (!cleaned || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(cleaned)) {
    return null;
  }
  const labels = cleaned.split(".").filter(Boolean);
  if (labels.length < 2) {
    return null;
  }
  if (labels.length >= 3) {
    const tailTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
    if (MULTI_PART_TLDS.has(tailTwo)) {
      return labels.slice(-3).join(".");
    }
  }
  return labels.slice(-2).join(".");
}

function formatDomainAgeLabel(ageDays: number): string {
  if (ageDays < 1) return "today";
  if (ageDays === 1) return "1 day ago";
  if (ageDays < 60) return `${ageDays} days ago`;
  const months = Math.floor(ageDays / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(ageDays / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function extractRegistrarName(data: Record<string, unknown>): string | undefined {
  const entities = Array.isArray(data.entities) ? data.entities : [];
  for (const rawEntity of entities) {
    if (!rawEntity || typeof rawEntity !== "object") continue;
    const entity = rawEntity as Record<string, unknown>;
    const roles = Array.isArray(entity.roles) ? entity.roles : [];
    if (!roles.includes("registrar")) continue;
    const vcard = Array.isArray(entity.vcardArray) ? entity.vcardArray : [];
    const fields = Array.isArray(vcard[1]) ? vcard[1] : [];
    for (const field of fields) {
      if (Array.isArray(field) && field[0] === "fn" && typeof field[3] === "string" && field[3].trim()) {
        return field[3].trim();
      }
    }
  }
  return undefined;
}

export function parseRdapRegistrationResult(
  domain: string,
  payload: unknown,
  nowMs: number = Date.now()
): DomainAgeLookupResult {
  if (!payload || typeof payload !== "object") {
    return {
      status: "unlisted",
      domain,
      message: `No registration date found in RDAP response for ${domain}.`,
    };
  }

  const record = payload as Record<string, unknown>;
  const events = Array.isArray(record.events) ? record.events : [];
  const regEvent = events.find((item) => {
    if (!item || typeof item !== "object") return false;
    const ev = item as Record<string, unknown>;
    return ev.eventAction === "registration" && typeof ev.eventDate === "string";
  }) as { eventDate?: string } | undefined;

  if (!regEvent?.eventDate) {
    return {
      status: "unlisted",
      domain,
      message: `RDAP returned no creation date for ${domain}. Verify it manually before signing in.`,
    };
  }

  const parsedMs = Date.parse(regEvent.eventDate);
  if (Number.isNaN(parsedMs)) {
    return {
      status: "unlisted",
      domain,
      message: `Could not parse RDAP registration timestamp for ${domain}.`,
    };
  }

  const ageDays = Math.max(0, Math.floor((nowMs - parsedMs) / 86400000));
  const registeredOn = new Date(parsedMs).toISOString().slice(0, 10);
  const registrar = extractRegistrarName(record);
  const registrarSuffix = registrar ? ` · Registrar: ${registrar}` : "";

  if (ageDays < 60) {
    return {
      status: "new",
      domain,
      registeredOn,
      ageDays,
      registrar,
      message: `Newly registered domain: ${domain} was created ${formatDomainAgeLabel(ageDays)} (${registeredOn})${registrarSuffix}. Treat urgent bank or KYC requests from fresh domains as high risk.`,
    };
  }

  return {
    status: "established",
    domain,
    registeredOn,
    ageDays,
    registrar,
    message: `${domain} was first registered ${formatDomainAgeLabel(ageDays)} (${registeredOn})${registrarSuffix}. Still confirm the exact spelling matches the official site.`,
  };
}

export async function lookupDomainRegistrationRdap(rawHost: string): Promise<DomainAgeLookupResult> {
  const domain = extractRegistrableDomain(rawHost);
  if (!domain) {
    return {
      status: "unavailable",
      domain: rawHost,
      message: "Live domain age check is only available for domain names, not raw IP addresses.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json, application/json" },
      signal: controller.signal,
    });
    if (res.status === 404) {
      return {
        status: "unlisted",
        domain,
        message: `RDAP found no registration record for ${domain}.`,
      };
    }
    if (!res.ok) {
      return {
        status: "error",
        domain,
        message: `RDAP registry returned status ${res.status} for ${domain}.`,
      };
    }
    const json = await res.json();
    return parseRdapRegistrationResult(domain, json);
  } catch {
    return {
      status: "error",
      domain,
      message: `Could not reach public RDAP servers to check ${domain} right now.`,
    };
  } finally {
    clearTimeout(timer);
  }
}
