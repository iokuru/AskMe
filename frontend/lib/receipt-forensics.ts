export interface ReceiptForensicsReport {
  isPaymentReceipt: boolean;
  editorMarkers: string[];
  verdict: "DANGER" | "CAUTION" | null;
  headline: string;
  explanation: string;
}

const EDITOR_SIGNATURES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /adobe\s+photoshop|photoshop/i, label: "Adobe Photoshop" },
  { pattern: /adobe\s+lightroom|lightroom/i, label: "Adobe Lightroom" },
  { pattern: /\bcanva\b/i, label: "Canva" },
  { pattern: /picsart/i, label: "PicsArt" },
  { pattern: /snapseed/i, label: "Snapseed" },
  { pattern: /\bgimp\b/i, label: "GIMP" },
  { pattern: /\bfigma\b/i, label: "Figma" },
  { pattern: /pixellab/i, label: "PixelLab" },
  { pattern: /coreldraw|corel\s+photo/i, label: "CorelDRAW" },
  { pattern: /paint\.net/i, label: "Paint.NET" },
  { pattern: /photopea/i, label: "Photopea" },
  { pattern: /\bpixlr\b/i, label: "Pixlr" },
  { pattern: /\bfotor\b/i, label: "Fotor" },
  { pattern: /\binshot\b/i, label: "InShot" },
];

const PAYMENT_RECEIPT_PHRASES: RegExp[] = [
  /\bpayment\s+(successful|success|completed|received|done)\b/i,
  /\bpaid\s+(to|successfully)\b/i,
  /\butr(\s*(no|number|id))?[\s:#-]*[a-z0-9]{6,}/i,
  /\bupi\s*(ref|reference|txn|transaction)(\s*(no|id))?/i,
  /\b(transaction|txn)\s*(id|no|number)[\s:#-]*[a-z0-9]{6,}/i,
  /\b(money\s+sent|transfer\s+successful|sent\s+successfully)\b/i,
];

const PAYMENT_APP_HINTS: RegExp[] = [
  /\b(phonepe|google\s*pay|gpay|paytm|bhim|amazon\s*pay|cred|famapp)\b/i,
  /(₹|rs\.?|inr)\s*[0-9,]+(\.[0-9]{1,2})?/i,
  /\b[a-z0-9.\-_]{2,}@(oksbi|okaxis|okicici|okhdfcbank|ybl|ibl|axl|paytm|upi)\b/i,
];

function extractPrintableAsciiChunks(bytes: Uint8Array): string {
  const chunks: string[] = [];
  let current = "";

  for (let i = 0; i < bytes.length; i += 1) {
    const code = bytes[i];
    if (code >= 0x20 && code <= 0x7e) {
      current += String.fromCharCode(code);
    } else if (current.length >= 4) {
      chunks.push(current);
      current = "";
    } else {
      current = "";
    }
  }
  if (current.length >= 4) {
    chunks.push(current);
  }
  return chunks.join("\n");
}

export function inspectImageMetadataBytes(buffer: ArrayBuffer): string[] {
  const view = new Uint8Array(buffer);
  if (view.length === 0) return [];

  const headEnd = Math.min(view.length, 131072);
  let extracted = extractPrintableAsciiChunks(view.subarray(0, headEnd));

  if (view.length > headEnd) {
    const tailStart = Math.max(headEnd, view.length - 32768);
    extracted += "\n" + extractPrintableAsciiChunks(view.subarray(tailStart));
  }

  if (!extracted) return [];

  const matched: string[] = [];
  for (const sig of EDITOR_SIGNATURES) {
    if (sig.pattern.test(extracted) && !matched.includes(sig.label)) {
      matched.push(sig.label);
    }
  }
  return matched;
}

export function analyzePaymentReceiptSignals(
  text: string,
  editorMarkers: string[]
): ReceiptForensicsReport {
  const cleanText = text.trim();
  const hasReceiptPhrase = PAYMENT_RECEIPT_PHRASES.some((pattern) => pattern.test(cleanText));
  const hintCount = PAYMENT_APP_HINTS.reduce(
    (count, pattern) => count + (pattern.test(cleanText) ? 1 : 0),
    0
  );
  const isPaymentReceipt = hasReceiptPhrase || hintCount >= 2;

  if (editorMarkers.length > 0 && isPaymentReceipt) {
    return {
      isPaymentReceipt: true,
      editorMarkers,
      verdict: "DANGER",
      headline: "Edited payment screenshot warning",
      explanation: `File metadata before upload mentions ${editorMarkers.join(", ")}. Scammers edit UPI confirmation screenshots to fake completed payments. Open your own bank or UPI app history before releasing goods, refunds, or money.`,
    };
  }

  if (editorMarkers.length > 0) {
    return {
      isPaymentReceipt: false,
      editorMarkers,
      verdict: "CAUTION",
      headline: "Image editing tool detected in metadata",
      explanation: `Original file headers mention ${editorMarkers.join(", ")}. Amounts, names, or official stamps in this image may have been modified. Verify directly inside the official app.`,
    };
  }

  if (isPaymentReceipt) {
    return {
      isPaymentReceipt: true,
      editorMarkers: [],
      verdict: "CAUTION",
      headline: "Verify this UPI payment in your own bank app",
      explanation:
        "Payment screenshots can be faked or reused even when no editor tag remains. Confirm the settled credit and UTR reference inside your own UPI or bank passbook before acting.",
    };
  }

  return {
    isPaymentReceipt: false,
    editorMarkers: [],
    verdict: null,
    headline: "",
    explanation: "",
  };
}
