import React from "react";
import { PhoneCall, ExternalLink } from "lucide-react";

export interface HotlineButtonProps {
  country: string;
  hotlineName?: string;
  phoneNumber?: string;
  officialUrl?: string;
}

const defaultHotlines: Record<string, { name: string; phone: string; numberLabel: string; url: string }> = {
  IN: { name: "National Cyber Crime Helpline", phone: "1930", numberLabel: "1930", url: "https://cybercrime.gov.in" },
  US: { name: "US FTC Fraud Hotline", phone: "+18773824357", numberLabel: "1-877-382-4357", url: "https://reportfraud.ftc.gov" },
  UK: { name: "UK Action Fraud", phone: "+443001232040", numberLabel: "0300 123 2040", url: "https://www.actionfraud.police.uk" },
  GB: { name: "UK Action Fraud", phone: "+443001232040", numberLabel: "0300 123 2040", url: "https://www.actionfraud.police.uk" },
  AU: { name: "Australian ReportCyber & Scamwatch", phone: "+611300292371", numberLabel: "1300 292 371", url: "https://www.cyber.gov.au/report-and-recover/report" },
  CA: { name: "Canadian Anti-Fraud Centre", phone: "+18884958501", numberLabel: "1-888-495-8501", url: "https://www.antifraudcentre-centreantifraude.ca" },
  NZ: { name: "New Zealand NetSafe", phone: "+64508638723", numberLabel: "0508 638 723", url: "https://www.netsafe.org.nz" },
};

function extractHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function HotlineButton({
  country,
  hotlineName,
  phoneNumber,
  officialUrl,
}: HotlineButtonProps) {
  const normCountry = (country || "IN").toUpperCase();
  const fallback = defaultHotlines[normCountry] || defaultHotlines.IN;

  const displayName = hotlineName || fallback.name;
  const telNumber = phoneNumber || fallback.phone;
  const visibleNumber = fallback.numberLabel || telNumber;
  const webUrl = officialUrl || fallback.url;
  const isIndia = normCountry === "IN";

  return (
    <div className="hotline-card">
      <div className="hotline-header">
        <span className="hotline-kicker">OFFICIAL HELPLINE</span>
        <h2 className="hotline-title">{displayName}</h2>
        <p className="hotline-desc">
          {isIndia
            ? "Call immediately if money was sent or OTP shared, or report the sender number on Chakshu."
            : "Contact official fraud specialists in your country to report or verify this incident."}
        </p>
      </div>

      <div className="hotline-actions">
        {telNumber && (
          <a
            href={telNumber.startsWith("tel:") ? telNumber : `tel:${telNumber}`}
            className="hotline-dial-btn"
            aria-label={`Call ${displayName} at ${visibleNumber}`}
          >
            <PhoneCall size={17} strokeWidth={2.2} aria-hidden="true" />
            <span>Dial {visibleNumber}</span>
          </a>
        )}

        <div className="hotline-links">
          {webUrl && (
            <a
              href={webUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hotline-web-link"
              aria-label={`Visit official reporting website for ${displayName}`}
            >
              <span>{isIndia ? "Report fraud: cybercrime.gov.in" : `Official portal (${extractHostname(webUrl)})`}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
          {isIndia && (
            <a
              href="https://sancharsaathi.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hotline-web-link"
              aria-label="Report suspicious SMS, call, or WhatsApp on Sanchar Saathi Chakshu"
            >
              <span>Report scam SMS/call: sancharsaathi.gov.in</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <style jsx>{`
        .hotline-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .hotline-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .hotline-kicker {
          font: 600 10px var(--font-mono);
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .hotline-title {
          font-size: 16px;
          font-weight: 650;
          color: var(--text-main);
          letter-spacing: -0.015em;
        }

        .hotline-desc {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.5;
        }

        .hotline-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .hotline-dial-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background-color: var(--color-primary);
          color: var(--button-on-primary);
          padding: 0 16px;
          border-radius: var(--radius-sm);
          text-decoration: none;
          min-height: 48px;
          font-size: 14px;
          font-weight: 650;
          transition: background-color 0.15s ease;
        }

        .hotline-dial-btn:hover {
          background-color: var(--color-primary-hover);
          color: var(--button-on-primary);
        }

        .hotline-links {
          display: flex;
          flex-direction: column;
          border-top: 1px solid var(--border-light);
          padding-top: 8px;
          gap: 6px;
        }

        .hotline-web-link {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          color: var(--text-main);
          font-size: 13px;
          font-weight: 550;
          text-decoration: none;
          padding: 6px 2px;
        }

        .hotline-web-link:hover {
          color: var(--color-primary);
        }
      `}</style>
    </div>
  );
}
