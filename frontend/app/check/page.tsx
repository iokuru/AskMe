"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { Dropzone } from "@/components/dropzone";
import { ContextNote } from "@/components/context-note";
import { PreviewCard } from "@/components/preview";
import { CheckButton } from "@/components/check-button";
import { HoldOffCard } from "@/components/hold-off-card";
import { AlternativeCard } from "@/components/alternative-card";
import { HotlineButton } from "@/components/hotline-button";
import { CountryPicker, detectBrowserCountry } from "@/components/country-picker";
import { ProgressCard } from "@/components/progress-card";
import { OfflineBanner } from "@/components/offline-banner";
import { FailureCard } from "@/components/failure-card";
import { QuotaCard } from "@/components/quota-card";
import { PracticeScenarios, sampleScenarios } from "@/components/practice-scenarios";
import { HistoryDrawer } from "@/components/history-drawer";
import { PairingModal } from "@/components/pairing-modal";
import { downscaleImage } from "@/lib/downscale";
import { loadAppConfig } from "@/lib/config";
import { getOrCreateDeviceId } from "@/lib/device";
import { saveLastResult } from "@/lib/storage";
import { saveLocalIncident } from "@/lib/standalone";
import { extractRegistrableDomain, inspectLinkOrHandle, lookupDomainRegistrationRdap, type DomainAgeLookupResult } from "@/lib/india-data";
import { analyzePaymentReceiptSignals, inspectImageMetadataBytes, type ReceiptForensicsReport } from "@/lib/receipt-forensics";
import { decodeQrFromBlob } from "@/lib/qr";
import { getHindiGuidance } from "@/lib/hindi";
import {
  requestPresignedUrl,
  uploadImageToS3,
  submitIntake,
  pollIncidentResult,
  type IncidentResult,
  ApiError,
} from "@/lib/api";
import { extractTextInBrowser } from "@/lib/ocr";
import {
  ArrowLeft,
  Image as ImageIcon,
  AlignLeft,
  FileText,
  Link2,
  X,
  Copy,
  Check,
  Share2,
  Volume2,
  Square,
  PhoneCall,
} from "lucide-react";

type FlowState = "idle" | "uploading" | "extracting" | "analyzing" | "result" | "quota" | "error";

function formatCategory(cat?: string): string {
  if (!cat) return "";
  const map: Record<string, string> = {
    bank: "Banking & UPI",
    delivery: "Parcel & Courier",
    utility: "Electricity & Telecom",
    prize: "Lottery & Reward",
    tech_support: "Tech Support",
    "tech support": "Tech Support",
    relative_in_need: "Family Impersonation",
    "relative in need": "Family Impersonation",
    romance: "Online Contact",
    tax: "Legal / Digital Arrest",
    other: "Suspicious Request",
  };
  return map[cat.toLowerCase()] || cat.charAt(0).toUpperCase() + cat.slice(1);
}

const indiaRedFlags = [
  { title: "Digital arrest calls", detail: "Police, CBI, or customs never conduct arrests or demand money over WhatsApp video." },
  { title: "UPI PIN to receive money", detail: "You never need to scan a QR code or enter your UPI PIN to receive cashback or refunds." },
  { title: "Electricity cut tonight", detail: "Power boards never send personal mobile numbers to update bills before midnight." },
  { title: "KYC or e-Challan APK files", detail: "Banks and traffic police never ask you to install .apk files on WhatsApp." },
];

export default function SeniorPage() {
  const [flowState, setFlowState] = useState<FlowState>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [contextText, setContextText] = useState("");
  const [pastedMessage, setPastedMessage] = useState("");
  const [checkedSnippet, setCheckedSnippet] = useState("");
  const [inputMode, setInputMode] = useState<"image" | "text" | "practice">("image");
  const [selectedCountry, setSelectedCountry] = useState("IN");
  const [result, setResult] = useState<IncidentResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPairingModal, setShowPairingModal] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wasImageCheck, setWasImageCheck] = useState(false);
  const [resultLang, setResultLang] = useState<"en" | "hi">("en");
  const [receiptCheck, setReceiptCheck] = useState<ReceiptForensicsReport | null>(null);
  const [rdapResult, setRdapResult] = useState<DomainAgeLookupResult | null>(null);
  const [rdapLoading, setRdapLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    let initialCountry = "IN";
    try {
      const saved = window.localStorage.getItem("askme_country");
      if (saved === "IN" || saved === "US" || saved === "UK" || saved === "AU") {
        initialCountry = saved;
      } else {
        const detected = detectBrowserCountry();
        if (detected === "UK" || detected === "AU") {
          initialCountry = detected;
        }
      }
    } catch {
      initialCountry = "IN";
    }
    setSelectedCountry(initialCountry);
    const params = new URLSearchParams(window.location.search);
    const requestedMode = params.get("mode");
    if (requestedMode === "image" || requestedMode === "text" || requestedMode === "practice") {
      setInputMode(requestedMode);
    }
    const requestedScenario = params.get("scenario") || params.get("example");
    const requestedText = params.get("text");
    const sharedTitle = params.get("title");
    const sharedUrl = params.get("url");
    const combinedSharedText = [sharedTitle?.trim(), requestedText?.trim(), sharedUrl?.trim()]
      .filter(Boolean)
      .join(" ")
      .trim();

    if (requestedScenario) {
      const match = sampleScenarios.find((s) => s.id === requestedScenario);
      const textToRun = match ? match.message : requestedScenario;
      setPastedMessage(textToRun);
      setInputMode("text");
      void executeCheck(textToRun, initialCountry);
    } else if (combinedSharedText) {
      setPastedMessage(combinedSharedText);
      setInputMode("text");
      void executeCheck(combinedSharedText, initialCountry);
    } else if (params.get("autofrom") === "home") {
      try {
        const pendingDataUrl = window.sessionStorage.getItem("askme_pending_image");
        if (pendingDataUrl) {
          window.sessionStorage.removeItem("askme_pending_image");
          fetch(pendingDataUrl)
            .then((res) => res.blob())
            .then((blob) => {
              const file = new File([blob], "screenshot.png", { type: blob.type || "image/png" });
              handleFileSelect(file);
              void executeCheck(undefined, initialCountry, file);
            })
            .catch(() => {
              setInputMode("image");
            });
        }
      } catch {
        setInputMode("image");
      }
    }
  }, []);

  const handleCountryChange = (country: string) => {
    setSelectedCountry(country);
    try {
      window.localStorage.setItem("askme_country", country);
    } catch {
      // ignore storage quota errors
    }
  };

  const handleFileSelect = (file: File) => {
    setErrorMessage(null);
    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
  };

  const handleReset = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setWasImageCheck(false);
    setReceiptCheck(null);
    setRdapResult(null);
    setRdapLoading(false);
    handleClearFile();
    setContextText("");
    setPastedMessage("");
    setCheckedSnippet("");
    setResult(null);
    setErrorMessage(null);
    setCopiedSummary(false);
    setFlowState("idle");
  };

  const handleToggleSpeak = () => {
    if (!result || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const hindiCopy = resultLang === "hi" ? getHindiGuidance(result.category, result.severity) : null;
    const textToSpeak = hindiCopy
      ? [hindiCopy.headline, hindiCopy.holdOff, hindiCopy.safeAlternative].filter(Boolean).join(". ")
      : [result.headline, result.hold_off, result.safe_alternative].filter(Boolean).join(". ");
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = resultLang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleTextPaste = (text: string) => {
    setPastedMessage((prev) => (prev ? `${prev}\n${text}` : text));
    setInputMode("text");
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.readAsDataURL(blob);
    });

  const executeCheck = async (textOverride?: string, countryOverride?: string, fileOverride?: File) => {
    const activeFile = fileOverride || (inputMode === "image" && !textOverride ? selectedFile : null);
    const activeText = textOverride !== undefined
      ? textOverride.trim()
      : (pastedMessage.trim() || contextText.trim());
    if (!activeFile && !activeText) return;

    setWasImageCheck(Boolean(activeFile));
    const activeCountry = countryOverride || selectedCountry;
    setErrorMessage(null);

    try {
      const config = await loadAppConfig();
      let objectKey: string | undefined;
      let thumbnailDataUrl: string | undefined;
      let extractedText = "";
      let decodedQr = "";
      let editorMarkers: string[] = [];

      if (activeFile) {
        setFlowState("extracting");
        window.scrollTo({ top: 0, behavior: "smooth" });
        try {
          const rawBytes = await activeFile.arrayBuffer();
          editorMarkers = inspectImageMetadataBytes(rawBytes);
        } catch {
          editorMarkers = [];
        }
        const { blob } = await downscaleImage(activeFile);

        const [ocrResult, qrResult] = await Promise.allSettled([
          extractTextInBrowser(blob),
          decodeQrFromBlob(blob),
        ]);
        if (ocrResult.status === "fulfilled") {
          extractedText = ocrResult.value;
        } else {
          console.warn("Client-side OCR warning:", ocrResult.reason);
        }
        if (qrResult.status === "fulfilled" && qrResult.value) {
          decodedQr = `QR code link: ${qrResult.value}`;
        }

        if (config.apiUrl) {
          setFlowState("uploading");
          const presign = await requestPresignedUrl(blob.type || "image/jpeg", activeFile.name);
          await uploadImageToS3(presign.upload_url, blob);
          objectKey = presign.image_key;
        } else {
          try {
            thumbnailDataUrl = await blobToDataUrl(blob);
          } catch {
          }
        }
      }

      const combinedText = [decodedQr, extractedText.trim(), activeText].filter(Boolean).join("\n");
      if (!combinedText) {
        setErrorMessage("No readable text was found in this image. Try cropping closer to the message or paste the text directly.");
        setFlowState("error");
        return;
      }

      const forensics = analyzePaymentReceiptSignals(combinedText, editorMarkers);
      setReceiptCheck(forensics.verdict ? forensics : null);
      setRdapResult(null);
      setRdapLoading(false);
      setCheckedSnippet(combinedText);
      setFlowState("analyzing");
      window.scrollTo({ top: 0, behavior: "smooth" });

      const intakeRes = await submitIntake({
        image_key: objectKey,
        user_context: combinedText,
        country: activeCountry,
      });

      const completed = await pollIncidentResult(intakeRes.incident_id);
      const inlineLinkCheck = inspectLinkOrHandle(combinedText);
      let finalResult = { ...completed, signals: [...(completed.signals || [])] };

      if (forensics.verdict === "DANGER") {
        finalResult.severity = "HIGH";
        finalResult.headline = forensics.headline;
        finalResult.what_this_is = forensics.explanation;
        finalResult.hold_off =
          "Do not release goods, send refunds, or trust this screenshot yet. Verify the settled credit in your own bank or UPI app history.";
        if (!finalResult.signals.includes(forensics.headline)) {
          finalResult.signals.unshift(forensics.headline);
        }
      } else if (inlineLinkCheck.verdict === "DANGER" && finalResult.severity === "LOW") {
        finalResult.severity = "MEDIUM";
        finalResult.headline = inlineLinkCheck.headline;
        finalResult.what_this_is = inlineLinkCheck.explanation;
        finalResult.hold_off = inlineLinkCheck.nextStep;
        if (!finalResult.signals.includes(inlineLinkCheck.headline)) {
          finalResult.signals.unshift(inlineLinkCheck.headline);
        }
      } else if (forensics.verdict === "CAUTION" && finalResult.severity === "LOW") {
        finalResult.severity = "MEDIUM";
        finalResult.headline = forensics.headline;
        finalResult.what_this_is = forensics.explanation;
        finalResult.hold_off =
          "Confirm the actual money credit and UTR reference inside your own UPI or bank passbook before acting.";
        if (!finalResult.signals.includes(forensics.headline)) {
          finalResult.signals.unshift(forensics.headline);
        }
      }

      if (!config.apiUrl && thumbnailDataUrl) {
        saveLocalIncident(finalResult, getOrCreateDeviceId(), thumbnailDataUrl);
      }
      saveLastResult(finalResult);
      setResult(finalResult);
      setFlowState("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 429) {
        setFlowState("quota");
        return;
      }
      const msg = err instanceof Error ? err.message : "Unable to complete safety check";
      setErrorMessage(msg);
      setFlowState("error");
    }
  };

  const handleCheck = () => {
    void executeCheck();
  };

  const handleSelectScenario = (messageText: string) => {
    handleClearFile();
    setPastedMessage(messageText);
    setInputMode("text");
    window.scrollTo({ top: 0, behavior: "smooth" });
    void executeCheck(messageText);
  };

  const buildShareText = (res: IncidentResult) => {
    const levelText =
      res.severity === "HIGH" ? "High Risk" : res.severity === "MEDIUM" ? "Needs Caution" : "Routine";
    const hotlinePart = res.hotline_phone ? `Helpline: ${res.hotline_phone}` : "";
    return `AskMe Check (${levelText}): ${res.headline || ""}\nDo not: ${res.hold_off}\nSafe step: ${res.safe_alternative}\n${hotlinePart}`.trim();
  };

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildShareText(result));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
    }
  };

  const hasInput =
    inputMode === "image"
      ? Boolean(selectedFile || contextText.trim() || pastedMessage.trim())
      : Boolean(pastedMessage.trim() || contextText.trim());

  const linkFinding = checkedSnippet ? inspectLinkOrHandle(checkedSnippet) : null;
  const showInlineLinkFinding = Boolean(linkFinding && linkFinding.kind !== "empty" && linkFinding.kind !== "unknown");
  const inlineRegistrableDomain =
    linkFinding?.kind === "url" && linkFinding.extractedTarget
      ? extractRegistrableDomain(linkFinding.extractedTarget)
      : null;

  const handleInlineRdapLookup = async () => {
    if (!inlineRegistrableDomain || rdapLoading) return;
    setRdapLoading(true);
    try {
      const lookup = await lookupDomainRegistrationRdap(inlineRegistrableDomain);
      setRdapResult(lookup);
    } finally {
      setRdapLoading(false);
    }
  };

  return (
    <Shell activeSection="senior">
      <div className={`page-wrapper ${flowState !== "idle" ? "page-active" : ""}`}>
        <OfflineBanner />

        {flowState === "idle" && (
          <div className="workbench">
            <header className="page-intro">
              <div>
                <h1>Check before you reply</h1>
                <p className="page-description">Upload a screenshot, paste an SMS or WhatsApp message, or test a common scam.</p>
              </div>
              <div className="region-control">
                <span>Helpline region</span>
                <CountryPicker selectedCountry={selectedCountry} onCountryChange={handleCountryChange} />
              </div>
            </header>

            <div className="workbench-grid">
              <section className="active-workspace" aria-label="Message input">
                <div className="tab-strip" role="tablist" aria-label="Choose input format">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === "image"}
                    className={`tab-item ${inputMode === "image" ? "tab-active" : ""}`}
                    onClick={() => setInputMode("image")}
                  >
                    <ImageIcon size={16} aria-hidden="true" />
                    <span>Screenshot</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === "text"}
                    className={`tab-item ${inputMode === "text" ? "tab-active" : ""}`}
                    onClick={() => setInputMode("text")}
                  >
                    <AlignLeft size={16} aria-hidden="true" />
                    <span>Message text</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inputMode === "practice"}
                    className={`tab-item ${inputMode === "practice" ? "tab-active" : ""}`}
                    onClick={() => setInputMode("practice")}
                  >
                    <FileText size={16} aria-hidden="true" />
                    <span>Try a sample</span>
                  </button>
                </div>

                <div className="workspace-body">
                  {inputMode === "image" && (
                    <div className="input-pane">
                      {!selectedFile ? (
                        <Dropzone onFileSelect={handleFileSelect} onTextPaste={handleTextPaste} />
                      ) : (
                        previewUrl && <PreviewCard file={selectedFile} previewUrl={previewUrl} onClear={handleClearFile} />
                      )}
                      <ContextNote mode="context" value={contextText} onChange={setContextText} />
                    </div>
                  )}
                  {inputMode === "text" && (
                    <div className="input-pane">
                      <ContextNote mode="paste" value={pastedMessage} onChange={setPastedMessage} />
                    </div>
                  )}
                  {inputMode === "practice" && (
                    <div className="input-pane">
                      <PracticeScenarios onSelectScenario={handleSelectScenario} />
                    </div>
                  )}
                  {inputMode !== "practice" && (
                    <div className="workspace-submit">
                      <CheckButton onClick={handleCheck} hasInput={hasInput} loading={false} />
                    </div>
                  )}
                </div>

                <div className="workspace-footer">
                  <span className="privacy-note">
                    <span className="privacy-dot" />
                    No account needed · Checked privately on your device
                  </span>
                  <div className="footer-actions">
                    <HistoryDrawer />
                    <button type="button" className="pair-trigger-btn" onClick={() => setShowPairingModal(true)}>
                      <Link2 size={15} aria-hidden="true" />
                      <span>Link caregiver</span>
                    </button>
                  </div>
                </div>
              </section>

              <aside className="guide-rail" aria-label="Common scam warning signs">
                <div className="guide-block">
                  <p className="guide-kicker">Common in India</p>
                  <h2>Watch out for these signs</h2>
                  <ul className="flags-list">
                    {indiaRedFlags.map((flag) => (
                      <li key={flag.title}>
                        <strong>{flag.title}</strong>
                        <p>{flag.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="guide-helpline-box">
                  <p className="guide-kicker">Emergency help</p>
                  <div className="helpline-stat">
                    <strong>1930</strong>
                    <span>24x7 National Cyber Crime Helpline</span>
                  </div>
                  <p className="helpline-sub">
                    Report lost money at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> or scam SMS/calls on <a href="https://sancharsaathi.gov.in" target="_blank" rel="noopener noreferrer">sancharsaathi.gov.in</a>.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        )}

        {(flowState === "uploading" ||
          flowState === "extracting" ||
          flowState === "analyzing") && (
          <ProgressCard
            phase={
              flowState === "extracting"
                ? "extracting"
                : flowState === "uploading"
                ? "uploading"
                : "analyzing"
            }
          />
        )}

        {flowState === "quota" && <QuotaCard country={selectedCountry} />}

        {flowState === "error" && (
          <FailureCard
            errorMessage={errorMessage || undefined}
            onRetry={handleCheck}
          />
        )}

        {flowState === "result" && result && (
          <div className="result-layout">
            <div className="result-topbar">
              <button type="button" className="back-link-btn" onClick={handleReset}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Check another message</span>
              </button>

              <div className="verdict-meta">
                <span className={`severity-indicator severity-${result.severity.toLowerCase()}`}>
                  <i />
                  {resultLang === "hi"
                    ? getHindiGuidance(result.category, result.severity).severityLabel
                    : result.severity === "HIGH"
                    ? "High risk"
                    : result.severity === "MEDIUM"
                    ? "Needs caution"
                    : "Looks routine"}
                </span>
                {result.category && (
                  <span className="category-label">
                    {resultLang === "hi"
                      ? getHindiGuidance(result.category, result.severity).categoryLabel
                      : formatCategory(result.category)}
                  </span>
                )}
                <div className="lang-toggle" role="group" aria-label="Guidance language">
                  <button
                    type="button"
                    className={`lang-btn ${resultLang === "en" ? "lang-active" : ""}`}
                    onClick={() => setResultLang("en")}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    className={`lang-btn ${resultLang === "hi" ? "lang-active" : ""}`}
                    onClick={() => setResultLang("hi")}
                  >
                    हिन्दी
                  </button>
                </div>
                <button
                  type="button"
                  className="listen-btn"
                  onClick={handleToggleSpeak}
                  aria-label={isSpeaking ? "Stop reading guidance aloud" : "Listen to guidance aloud"}
                >
                  {isSpeaking ? <Square size={13} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
                  <span>{isSpeaking ? "Stop" : "Listen"}</span>
                </button>
              </div>
            </div>

            <div className="result-grid">
              <div className="result-main">
                <header className="result-header">
                  <h1 className="result-title">
                    {resultLang === "hi"
                      ? getHindiGuidance(result.category, result.severity).headline
                      : result.headline || "Here is what to do next."}
                  </h1>
                  <p className="result-subtitle">
                    {resultLang === "hi"
                      ? getHindiGuidance(result.category, result.severity).whatThisIs
                      : result.what_this_is || "Review these steps before responding or sharing personal details."}
                  </p>
                  {result.severity === "HIGH" && (
                    <a
                      href={`tel:${(result.hotline_phone || "1930").replace(/\s+/g, "")}`}
                      className="mobile-urgent-dial"
                    >
                      <PhoneCall size={16} aria-hidden="true" />
                      <span>Call {result.hotline_phone || "1930"} now</span>
                    </a>
                  )}
                </header>

                <HoldOffCard
                  title={resultLang === "hi" ? getHindiGuidance(result.category, result.severity).holdOffTitle : undefined}
                  advice={
                    resultLang === "hi"
                      ? getHindiGuidance(result.category, result.severity).holdOff
                      : result.hold_off || result.what_to_do_next || ""
                  }
                  severity={result.severity}
                />

                {result.what_to_do_next && result.hold_off && result.what_to_do_next !== result.hold_off && (
                  <div className="steps-card">
                    <h2 className="steps-title">
                      {resultLang === "hi"
                        ? getHindiGuidance(result.category, result.severity).stepsTitle
                        : "Recommended next steps"}
                    </h2>
                    <p className="steps-text">
                      {resultLang === "hi"
                        ? getHindiGuidance(result.category, result.severity).nextSteps
                        : result.what_to_do_next}
                    </p>
                  </div>
                )}

                <AlternativeCard
                  title={resultLang === "hi" ? getHindiGuidance(result.category, result.severity).safeTitle : undefined}
                  action={
                    resultLang === "hi"
                      ? getHindiGuidance(result.category, result.severity).safeAlternative
                      : result.safe_alternative
                  }
                />

                {result.signals && result.signals.length > 0 && (
                  <div className="signals-panel">
                    <div className="signals-head">
                      <span>Why this was flagged</span>
                      <span>{result.signals.length} signal{result.signals.length > 1 ? "s" : ""}</span>
                    </div>
                    <ul className="signals-list">
                      {result.signals.map((sig, idx) => (
                        <li key={idx}>{sig}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {receiptCheck && receiptCheck.verdict && (
                  <div className={`inline-link-card verdict-${receiptCheck.verdict.toLowerCase()}`}>
                    <div className="inline-link-head">
                      <span className="inline-link-label">
                        <span className="inline-link-dot" aria-hidden="true" />
                        <strong>Payment receipt check</strong>
                      </span>
                      {receiptCheck.editorMarkers.length > 0 ? (
                        <span className="inline-link-target">{receiptCheck.editorMarkers.join(", ")}</span>
                      ) : null}
                    </div>
                    <p className="inline-link-headline">{receiptCheck.headline}</p>
                    <p className="inline-link-desc">{receiptCheck.explanation}</p>
                  </div>
                )}

                {showInlineLinkFinding && linkFinding && (
                  <div className={`inline-link-card verdict-${linkFinding.verdict.toLowerCase()}`}>
                    <div className="inline-link-head">
                      <span className="inline-link-label">
                        <span className="inline-link-dot" aria-hidden="true" />
                        <strong>Link / handle inspection</strong>
                      </span>
                      {linkFinding.extractedTarget ? (
                        <span className="inline-link-target">{linkFinding.extractedTarget}</span>
                      ) : null}
                    </div>
                    <p className="inline-link-headline">{linkFinding.headline}</p>
                    <p className="inline-link-desc">{linkFinding.explanation}</p>
                    {inlineRegistrableDomain && (
                      <div className="inline-rdap-wrap">
                        <button
                          type="button"
                          className="inline-rdap-btn"
                          onClick={handleInlineRdapLookup}
                          disabled={rdapLoading}
                        >
                          {rdapLoading
                            ? `Checking ${inlineRegistrableDomain} age...`
                            : `Check domain age (${inlineRegistrableDomain})`}
                        </button>
                        {rdapResult && (
                          <p className={`inline-rdap-note rdap-${rdapResult.status}`} role="status">
                            {rdapResult.message}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <aside className="result-rail">
                <HotlineButton
                  country={result.country || selectedCountry}
                  hotlineName={result.hotline_name}
                  phoneNumber={result.hotline_phone}
                  officialUrl={result.hotline_url}
                />

                <div className="share-panel">
                  <span className="rail-kicker">Ask family for a second opinion</span>
                  <p>Share this summary with a family member before taking action.</p>
                  <div className="share-actions">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(buildShareText(result))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="share-wa-btn"
                    >
                      <Share2 size={15} aria-hidden="true" />
                      <span>Share on WhatsApp</span>
                    </a>
                    <button type="button" className="copy-summary-btn" onClick={handleCopySummary}>
                      {copiedSummary ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copiedSummary ? "Copied" : "Copy text"}</span>
                    </button>
                  </div>
                </div>

                {checkedSnippet && (
                  <div className="snippet-panel">
                    <span className="rail-kicker">Message checked</span>
                    <p className="snippet-text">{checkedSnippet}</p>
                    {wasImageCheck && (
                      <p className="exif-privacy-note">
                        Processed in your browser · EXIF metadata stripped on resize · never uploaded
                      </p>
                    )}
                  </div>
                )}

                <div className="tools-links-panel">
                  <span className="rail-kicker">Related tools</span>
                  <Link href="/recovery" className="rail-route-link">
                    Already clicked or paid? Follow recovery steps
                  </Link>
                  <Link href="/directory" className="rail-route-link">
                    Verify official bank & helpline numbers
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        )}

        {showPairingModal && (
          <div className="pair-modal-overlay" role="dialog" aria-modal="true" aria-label="Link with a trusted caregiver">
            <div className="pair-modal-backdrop" onClick={() => setShowPairingModal(false)} />
            <div className="pair-modal-dialog">
              <button
                type="button"
                className="pair-modal-close"
                onClick={() => setShowPairingModal(false)}
                aria-label="Close caregiver link dialog"
              >
                <X size={18} />
              </button>
              <PairingModal onClose={() => setShowPairingModal(false)} />
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .page-wrapper {
          color: var(--text-main);
          width: 100%;
        }

        .workbench {
          display: grid;
          gap: 28px;
          max-width: 1200px;
          margin: 4px auto 0;
        }

        .page-intro {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
          padding: 0 0 22px;
          border-bottom: 1px solid var(--border-light);
        }

        .page-kicker {
          margin: 0 0 8px;
          color: var(--text-muted);
          font: 600 11px/1 var(--font-mono);
          letter-spacing: 0.12em;
        }

        .page-intro h1 {
          margin: 0;
          color: var(--text-main);
          font-size: clamp(28px, 3.4vw, 40px);
          line-height: 1.1;
          letter-spacing: -0.03em;
          font-weight: 650;
        }

        .page-description {
          margin: 8px 0 0;
          color: var(--text-muted);
          font-size: 15px;
        }

        .region-control {
          display: grid;
          gap: 6px;
          color: var(--text-muted);
          font-size: 12px;
          font-weight: 550;
        }

        .workbench-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.75fr);
          gap: 24px;
          align-items: start;
        }

        .active-workspace {
          overflow: hidden;
          background: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-card);
        }

        .tab-strip {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px;
          border-bottom: 1px solid var(--border-light);
          background: var(--bg-muted);
          overflow-x: auto;
        }

        .tab-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 38px;
          padding: 0 14px;
          border: 1px solid transparent;
          border-radius: 8px;
          background: transparent;
          color: var(--text-muted);
          font-size: 13.5px;
          font-weight: 560;
          cursor: pointer;
          white-space: nowrap;
          transition: color 140ms ease, background 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
        }

        .tab-item:hover {
          color: var(--text-main);
          background: var(--bg-secondary);
        }

        .tab-active {
          color: var(--text-main);
          background: var(--gallery-card);
          border-color: var(--border-light);
          box-shadow: var(--shadow-sm);
          font-weight: 620;
        }

        .tab-active :global(svg) {
          color: var(--link-color);
        }

        .workspace-body {
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 20px;
        }

        .input-pane {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .workspace-submit {
          margin-top: 2px;
        }

        .workspace-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding: 12px 20px;
          border-top: 1px solid var(--border-light);
          background: var(--bg-muted);
        }

        .privacy-note {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--text-muted);
          font-size: 12px;
        }

        .privacy-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--link-color);
        }

        .footer-actions {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .footer-actions :global(.history-wrapper) {
          margin-top: 0;
        }

        .footer-actions :global(.history-toggle-btn) {
          padding: 6px 8px;
          font-size: 13px;
        }

        .pair-trigger-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 8px;
          border-radius: var(--radius-sm);
        }

        .pair-trigger-btn:hover {
          color: var(--link-color);
        }

        .guide-rail {
          display: grid;
          gap: 16px;
        }

        .guide-block,
        .guide-helpline-box {
          padding: 18px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--gallery-card);
          box-shadow: var(--shadow-card);
        }

        .guide-helpline-box {
          background: var(--bg-muted);
        }

        .guide-kicker {
          font-size: 12px;
          font-weight: 560;
          color: var(--text-muted);
          margin: 0 0 4px;
        }

        .guide-block h2 {
          font-size: 16px;
          font-weight: 640;
          margin: 0 0 12px;
          color: var(--text-main);
        }

        .flags-list {
          list-style: none;
          display: grid;
          gap: 0;
        }

        .flags-list li {
          padding: 10px 0;
          border-top: 1px solid var(--border-light);
        }

        .flags-list strong {
          display: block;
          font-size: 13px;
          font-weight: 620;
          color: var(--text-main);
        }

        .flags-list p {
          margin-top: 3px;
          font-size: 12px;
          line-height: 1.45;
          color: var(--text-muted);
        }

        .helpline-stat {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin: 6px 0 8px;
        }

        .helpline-stat strong {
          font: 700 22px var(--font-mono);
          color: var(--link-color);
        }

        .helpline-stat span {
          font-size: 13px;
          font-weight: 560;
          color: var(--text-main);
        }

        .helpline-sub {
          font-size: 12px;
          line-height: 1.5;
          color: var(--text-muted);
        }

        .helpline-sub a {
          color: var(--color-primary);
          text-decoration: underline;
        }

        .result-layout {
          max-width: 1120px;
          margin: 4px auto 0;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .result-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border-light);
        }

        .back-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 40px;
          padding: 0 12px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-main);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .back-link-btn:hover {
          border-color: var(--border-medium);
        }

        .verdict-meta {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px 12px;
          font-size: 13px;
        }

        .severity-indicator {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-weight: 650;
          color: var(--text-main);
        }

        .severity-indicator i {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .severity-high i {
          background: var(--color-danger-border);
        }

        .severity-medium i {
          background: var(--color-accent-border);
        }

        .severity-low i {
          background: var(--color-safe-border);
        }

        .category-label {
          color: var(--text-muted);
          padding-left: 12px;
          border-left: 1px solid var(--border-light);
          font-weight: 550;
        }

        .listen-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--gallery-card);
          color: var(--text-main);
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .listen-btn:hover {
          border-color: var(--border-medium);
        }

        .lang-toggle {
          display: inline-flex;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--chrome-bg);
          overflow: hidden;
        }

        .lang-btn {
          border: 0;
          background: transparent;
          color: var(--text-muted);
          padding: 5px 10px;
          font-size: 12px;
          font-weight: 560;
          cursor: pointer;
        }

        .lang-active {
          background: var(--gallery-card);
          color: var(--text-main);
          font-weight: 640;
        }

        .result-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.75fr);
          gap: 22px;
          align-items: start;
        }

        .result-main {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .result-header {
          padding-bottom: 4px;
        }

        .result-title {
          font-size: clamp(24px, 2.8vw, 32px);
          font-weight: 650;
          line-height: 1.15;
          letter-spacing: -0.025em;
          color: var(--text-main);
          margin: 0;
        }

        .result-subtitle {
          font-size: 15px;
          line-height: 1.55;
          color: var(--text-muted);
          margin-top: 8px;
        }

        :global(.mobile-urgent-dial) {
          display: none;
        }

        .steps-card {
          background-color: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          box-shadow: var(--shadow-card);
        }

        .section-kicker,
        .rail-kicker {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-main);
        }

        .steps-title {
          font-size: 16px;
          font-weight: 640;
          color: var(--text-main);
          margin: 0;
        }

        .steps-text {
          font-size: 14px;
          line-height: 1.65;
          color: var(--text-muted);
          white-space: pre-line;
          margin: 2px 0 0;
        }

        .signals-panel {
          background: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          overflow: hidden;
          box-shadow: var(--shadow-card);
        }

        .signals-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 11px 16px;
          background: var(--bg-muted);
          border-bottom: 1px solid var(--border-light);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-main);
        }

        .signals-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .signals-list li {
          padding: 11px 16px;
          font-size: 13px;
          line-height: 1.45;
          color: var(--text-main);
          border-bottom: 1px solid var(--border-light);
        }

        .signals-list li:last-child {
          border-bottom: 0;
        }

        .inline-link-card {
          background: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 15px 18px;
          display: grid;
          gap: 5px;
          box-shadow: var(--shadow-card);
        }

        .inline-link-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .inline-link-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex: none;
          background: var(--text-muted);
        }

        .verdict-danger .inline-link-dot {
          background: var(--color-danger-border);
        }

        .verdict-caution .inline-link-dot {
          background: var(--color-accent-border);
        }

        .verdict-safe .inline-link-dot {
          background: var(--color-safe-border);
        }

        .inline-link-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
          flex-wrap: wrap;
        }

        .inline-link-head strong {
          font-size: 13px;
          font-weight: 620;
          color: var(--text-muted);
        }

        .inline-link-target {
          font: 500 12px var(--font-mono);
          color: var(--text-muted);
          overflow-wrap: anywhere;
        }

        .inline-link-headline {
          margin: 0;
          font-size: 14.5px;
          font-weight: 640;
          color: var(--text-main);
        }

        .inline-link-desc {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          color: var(--text-muted);
        }

        .inline-rdap-wrap {
          margin-top: 6px;
          display: grid;
          gap: 6px;
          justify-items: start;
        }

        .inline-rdap-btn {
          padding: 6px 11px;
          border-radius: 6px;
          border: 1px solid var(--border-light);
          background: var(--bg-page);
          color: var(--text-main);
          font-size: 12px;
          font-weight: 560;
          cursor: pointer;
          font-family: inherit;
        }

        .inline-rdap-btn:hover:not(:disabled) {
          border-color: var(--border-medium);
          background: var(--bg-card-hover);
        }

        .inline-rdap-note {
          margin: 0;
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--text-main);
        }

        .rdap-new {
          color: var(--danger-title);
        }

        .rdap-established {
          color: var(--safe-title);
        }

        .exif-privacy-note {
          margin: 4px 0 0;
          padding-top: 8px;
          border-top: 1px solid var(--border-light);
          font-size: 12px;
          color: var(--link-color);
        }

        .result-rail {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .share-panel,
        .snippet-panel,
        .tools-links-panel {
          background: var(--gallery-card);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          box-shadow: var(--shadow-card);
        }

        :global(.rail-route-link) {
          font-size: 13px;
          font-weight: 580;
          color: var(--link-color);
          text-decoration: none;
          line-height: 1.4;
        }

        :global(.rail-route-link:hover) {
          text-decoration: underline;
        }

        .share-panel p {
          font-size: 13px;
          line-height: 1.45;
          color: var(--text-muted);
        }

        .share-actions {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 8px;
          margin-top: 4px;
        }

        .share-wa-btn,
        .copy-summary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 40px;
          padding: 0 12px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-light);
          background: var(--bg-muted);
          color: var(--text-main);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }

        .share-wa-btn:hover,
        .copy-summary-btn:hover {
          border-color: var(--link-color);
          color: var(--link-color);
        }

        .snippet-text {
          font-size: 12px;
          line-height: 1.5;
          color: var(--text-muted);
          overflow-wrap: anywhere;
          max-height: 140px;
          overflow-y: auto;
        }

        .page-active {
          min-height: 70vh;
        }

        .pair-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .pair-modal-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
        }

        .pair-modal-dialog {
          position: relative;
          z-index: 201;
          width: 100%;
          max-width: 480px;
        }

        .pair-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 202;
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          background: var(--bg-card);
          color: var(--text-muted);
          cursor: pointer;
        }

        .pair-modal-close:hover {
          color: var(--text-main);
        }

        @media (max-width: 960px) {
          .workbench-grid,
          .result-grid {
            grid-template-columns: 1fr;
          }
          :global(.mobile-urgent-dial) {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            min-height: 46px;
            margin-top: 14px;
            padding: 0 16px;
            border-radius: var(--radius-sm);
            background: var(--danger-btn-bg);
            color: var(--danger-btn-ink);
            font-size: 14.5px;
            font-weight: 650;
            text-decoration: none;
          }
        }

        @media (max-width: 720px) {
          .page-intro {
            align-items: flex-start;
            flex-direction: column;
            gap: 14px;
          }
          .result-topbar {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }
          .verdict-meta {
            gap: 8px 10px;
          }
          .category-label {
            padding-left: 0;
            border-left: 0;
          }
          .back-link-btn,
          .listen-btn,
          .inline-rdap-btn {
            min-height: 40px;
          }
          .lang-btn {
            min-height: 36px;
            padding: 6px 12px;
          }
          .workspace-body {
            padding: 14px;
          }
          .workspace-footer {
            padding: 12px 14px;
          }
          .share-actions {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 560px) {
          .tab-strip {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            overflow-x: visible;
          }
          .tab-item {
            flex-direction: column;
            justify-content: center;
            padding: 8px 4px;
            font-size: 12px;
            gap: 4px;
            white-space: nowrap;
            text-align: center;
            min-height: 48px;
          }
        }
      `}</style>
    </Shell>
  );
}
