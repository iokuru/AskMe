export interface HindiGuidanceCopy {
  severityLabel: string;
  categoryLabel: string;
  headline: string;
  whatThisIs: string;
  holdOff: string;
  safeAlternative: string;
  nextSteps: string;
  holdOffTitle: string;
  safeTitle: string;
  stepsTitle: string;
}

const CATEGORY_HI: Record<string, string> = {
  bank: "बैंकिंग और UPI",
  delivery: "पार्सल और कूरियर",
  utility: "बिजली और टेलीकॉम",
  prize: "लॉटरी और इनाम",
  "tech support": "टेक सपोर्ट",
  tech_support: "टेक सपोर्ट",
  "relative in need": "परिवार का बहाना",
  relative_in_need: "परिवार का बहाना",
  romance: "ऑनलाइन संपर्क",
  tax: "कानूनी / डिजिटल अरेस्ट",
  other: "संदिग्ध संदेश",
};

export function getHindiGuidance(
  category: string | undefined,
  severity: "HIGH" | "MEDIUM" | "LOW"
): HindiGuidanceCopy {
  const severityLabel =
    severity === "HIGH"
      ? "गंभीर जोखिम"
      : severity === "MEDIUM"
      ? "सावधानी बरतें"
      : "सामान्य संदेश";

  const catKey = (category || "other").toLowerCase();
  const categoryLabel = CATEGORY_HI[catKey] || "संदिग्ध संदेश";

  if (severity === "LOW") {
    return {
      severityLabel,
      categoryLabel,
      headline: "यह एक सामान्य सूचना जैसा दिखता है।",
      whatThisIs:
        "इस संदेश में तत्काल भुगतान या संदिग्ध लिंक के संकेत नहीं मिले हैं। फिर भी किसी अनजान व्यक्ति को OTP न दें।",
      holdOff: "कोई जल्दबाज़ी न करें। अपना समय लें और भरोसा होने पर ही आगे बढ़ें।",
      safeAlternative: "संदेश भेजने वाले की आधिकारिक ऐप या वेबसाइट पर जानकारी दोबारा जांच लें।",
      nextSteps: "1. जांचें कि क्या आपने इस अपडेट की अपेक्षा की थी।\n2. OTP या PIN कभी साझा न करें।",
      holdOffTitle: "अभी क्या न करें",
      safeTitle: "सुरक्षित विकल्प",
      stepsTitle: "आगे क्या करें",
    };
  }

  switch (catKey) {
    case "bank":
      return {
        severityLabel,
        categoryLabel,
        headline: "लिंक न खोलें और UPI PIN या OTP न डालें।",
        whatThisIs:
          "यह संदेश बैंक या UPI ऐप जैसा दिखकर पैसे निकालने या जानकारी लेने की कोशिश कर रहा है। पैसे प्राप्त करने के लिए कभी PIN या QR स्कैन नहीं लगता।",
        holdOff:
          "किसी अनजान लिंक पर क्लिक न करें, QR कोड स्कैन न करें और कोई UPI PIN या OTP न डालें।",
        safeAlternative:
          "अपने फोन में असली PhonePe, GPay या बैंक ऐप सीधे खोलकर बैलेंस जांचें या कार्ड के पीछे लिखे नंबर पर कॉल करें।",
        nextSteps:
          "1. लिंक या QR कोड से दूर रहें।\n2. अपना बैंक ऐप सीधे खोलकर खाता जांचें।\n3. पैसे कटने या OTP देने पर तुरंत 1930 पर कॉल करें।",
        holdOffTitle: "अभी क्या न करें",
        safeTitle: "सुरक्षित विकल्प",
        stepsTitle: "आगे क्या करें",
      };
    case "utility":
      return {
        severityLabel,
        categoryLabel,
        headline: "बिजली कटने की धमकी पर दिए नंबर पर कॉल न करें।",
        whatThisIs:
          "बिजली विभाग (BESCOM, MSEDCL आदि) रात में कनेक्शन काटने के लिए निजी मोबाइल नंबर पर कॉल या तुरंत भुगतान करने को नहीं कहते।",
        holdOff: "संदेश में दिए गए मोबाइल नंबर पर कॉल न करें और कोई भुगतान न भेजें।",
        safeAlternative:
          "अपने पुराने बिजली बिल पर लिखे नंबर या आधिकारिक बिजली बोर्ड ऐप पर जाकर बकाया जांचें।",
        nextSteps:
          "1. दिए गए निजी नंबर पर कॉल न करें।\n2. पिछले बिल या आधिकारिक वेबसाइट से जांच करें।\n3. संदिग्ध नंबर sancharsaathi.gov.in पर रिपोर्ट करें।",
        holdOffTitle: "अभी क्या न करें",
        safeTitle: "सुरक्षित विकल्प",
        stepsTitle: "आगे क्या करें",
      };
    case "delivery":
      return {
        severityLabel,
        categoryLabel,
        headline: "पार्सल शुल्क के लिए किसी लिंक पर भुगतान न करें।",
        whatThisIs:
          "India Post या कूरियर कंपनियां 25 रुपये जैसे छोटे शुल्क के लिए SMS लिंक नहीं भेजतीं। यह नकली भुगतान पेज हो सकता है।",
        holdOff: "ट्रैकिंग लिंक पर क्लिक न करें और कार्ड या UPI विवरण न भरें।",
        safeAlternative:
          "indiapost.gov.in या खरीदारी वाली ऐप पर सीधे जाकर अपना ऑर्डर ट्रैक करें।",
        nextSteps:
          "1. SMS में आए लिंक को न खोलें।\n2. आधिकारिक वेबसाइट पर ट्रैकिंग नंबर डालें।\n3. यदि कोई ऑर्डर नहीं है तो संदेश हटा दें।",
        holdOffTitle: "अभी क्या न करें",
        safeTitle: "सुरक्षित विकल्प",
        stepsTitle: "आगे क्या करें",
      };
    case "tax":
      return {
        severityLabel,
        categoryLabel,
        headline: "वीडियो कॉल और 'डिजिटल अरेस्ट' की धमकी से न डरें।",
        whatThisIs:
          "पुलिस, CBI, NCB या सरकारी अधिकारी कभी WhatsApp वीडियो कॉल पर गिरफ्तारी नहीं करते और न ही जांच के नाम पर पैसे मांगते हैं।",
        holdOff:
          "तुरंत कॉल काट दें। डर में कोई पैसा ट्रांसफर न करें और आधार या बैंक जानकारी न दें।",
        safeAlternative:
          "अपने नजदीकी पुलिस थाने या 1930 साइबर क्राइम हेल्पलाइन पर सीधे संपर्क करें।",
        nextSteps:
          "1. वीडियो या फोन कॉल तुरंत काटें।\n2. कोई सुरक्षा जमा राशि ट्रांसफर न करें।\n3. परिवार को बताएं और 1930 या cybercrime.gov.in पर शिकायत करें।",
        holdOffTitle: "अभी क्या न करें",
        safeTitle: "सुरक्षित विकल्प",
        stepsTitle: "आगे क्या करें",
      };
    default:
      return {
        severityLabel,
        categoryLabel,
        headline: "जवाब न दें और अनजान लिंक पर क्लिक न करें।",
        whatThisIs:
          "इस संदेश में जल्दबाज़ी, लालच या संदिग्ध लिंक के संकेत हैं। आगे बढ़ने से पहले जांचना जरूरी है।",
        holdOff: "लिंक पर क्लिक न करें, पैसे न भेजें और निजी जानकारी साझा न करें।",
        safeAlternative:
          "किसी विश्वसनीय परिवारजन से सलाह लें और कंपनी की आधिकारिक वेबसाइट से पुष्टि करें।",
        nextSteps:
          "1. संदेश भेजने वाले को ब्लॉक करें।\n2. लिंक या फाइल न खोलें।\n3. संदिग्ध नंबर 1930 या sancharsaathi.gov.in पर रिपोर्ट करें।",
        holdOffTitle: "अभी क्या न करें",
        safeTitle: "सुरक्षित विकल्प",
        stepsTitle: "आगे क्या करें",
      };
  }
}
