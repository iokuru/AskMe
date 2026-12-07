import type { IncidentResult } from "./api";

interface HotlineInfo {
  country: string;
  name: string;
  number: string;
  url: string;
}

const HOTLINES: Record<string, HotlineInfo> = {
  US: {
    country: "US",
    name: "US FTC Fraud Hotline",
    number: "1-877-382-4357",
    url: "https://reportfraud.ftc.gov",
  },
  GB: {
    country: "UK",
    name: "UK Action Fraud",
    number: "0300 123 2040",
    url: "https://www.actionfraud.police.uk",
  },
  UK: {
    country: "UK",
    name: "UK Action Fraud",
    number: "0300 123 2040",
    url: "https://www.actionfraud.police.uk",
  },
  IN: {
    country: "IN",
    name: "India National Cyber Crime Helpline",
    number: "1930",
    url: "https://cybercrime.gov.in",
  },
  AU: {
    country: "AU",
    name: "Australian ReportCyber & Scamwatch",
    number: "1300 292 371",
    url: "https://www.cyber.gov.au/report-and-recover/report",
  },
  CA: {
    country: "CA",
    name: "Canadian Anti-Fraud Centre",
    number: "1-888-495-8501",
    url: "https://www.antifraudcentre-centreantifraude.ca",
  },
  NZ: {
    country: "NZ",
    name: "New Zealand NetSafe",
    number: "0508 638 723",
    url: "https://www.netsafe.org.nz",
  },
};

const damageControlRegex = /\b(i\s*clicked|i\s*(already\s*)?(sent|paid|wired|transferred)|i\s*gave(\s*them)?\s*(the\s*)?(otp|code|pin|digits)|(entered|typed)(\s*in)?\s*(my\s*)?(card|debit|credit|cvv|pin|numbers?|details)|i\s*let\s*(them|the\s*caller)\s*connect|installed\s*(the\s*)?apk|download\s*karke\s*install|maine\s*.*(paise|qr|pin|apk)|scanned\s*(the\s*)?qr|already\s*bought.*gift\s*cards?|read\s*(the\s*)?numbers\s*to|transferred\s*bitcoin|wired\s*(the\s*)?money|panicked\s*and\s*(already\s*)?(entered|typed|wired|sent|paid|gave)|spoke\s*to\s*someone.*gave.*code)\b/i;
const deliveryFeeRegex = /\b(redelivery(\s*fee)?|postage\s*(fee|due)|customs\s*(fee|duty|clearance)|parcel\s*(is\s*)?on\s*hold|package\s*(is\s*)?on\s*hold|on\s*hold\s*due\s*to|unpaid\s*(duty|postage|fee|handling\s*fee)|handling\s*fee\s*of|pay\s*(fee|duty|postage|((rs\.?|inr|₹|\$)\s*)?\d+(\.\d+)?\s*(redelivery\s*)?(fee|postage|duty|charges?))|delivery\s*attempted.*fee|clear\s*(the\s*)?pkg|clearance\s*fee|customs\s*duty\s*of|pay\s*a\s*small\s*redelivery\s*fee|india\s*post.*(fee|incomplete\s*address))\b/i;
const bankSecurityRegex = /\b(card\s*(has\s*been\s*)?(temporarily\s*)?(suspended|blocked|locked|restricted)|account\s*(has\s*been\s*)?(suspended|locked|blocked|frozen)|unusual\s*(login|activity|charge|debit)|fraud(ulent)?\s*(charge|attempt|alert|transaction|activity)|unauthorized\s*(login|transaction|charge)|verify\s*(your\s*)?identity\s*(immediately|now|at)|unblock\s*now|reactivate\s*account|account\s*block\s*(kar|ho)|netbanking\s*will\s*be\s*blocked|pan\s*card\s*(update|kyc).*link|(reward\s*points?|credit\s*points?).*(expire|redeem|cash|lapse)|security\s*alert.*card|security\s*agent.*(tell|stop|charge)|lock\s*card\s*immediately)\b/i;
const digitalArrestRegex = /\b(digital\s*arrest|narcotics\s*(wing|control\s*bureau|detected|seized)|mumbai\s*crime\s*branch|customs\s*narcotics|(remain|stay)\s*on\s*(whatsapp\s*)?(video\s*)?call|cbi\s*(court|police|notice|warrant)|arrest\s*warrant|court\s*summons|police\s*will\s*(reach|arrest)|digital\s*arrest\s*warrant|money\s*laundering.*arrest|investigation.*police\s*will|\btrai\b.*(disconnected|blocked))\b/i;
const upiQrRegex = /\b(scan(\s*this)?\s*qr\s*code\s*to\s*receive|scan\s*(this\s*)?qr\s*code.*upi\s*pin|enter(\s*your)?\s*(secret\s*|4[- ]digit\s*|6[- ]digit\s*)?upi\s*pin\s*to\s*(receive|credit|claim|add)|approve(\s*the)?\s*collect\s*request|phonepe.*upi\s*pin.*(receive|credit)|googlepay.*upi\s*pin.*(receive|credit)|qr\s*code\s*scan\s*karo.*(upi\s*)?pin|upi\s*pin\s*daalo.*account|cashback.*upi\s*pin)\b|(?:upi|tez|phonepe|paytmmp):\/\/(?:upi\/)?pay\?/i;
const kycPanRegex = /\b(kyc\s*(has\s*)?expired|update\s*(your\s*)?(pan|aadhaar|kyc)|pan\s*card\s*(update|details)|sim\s*(card\s*)?(will\s*be\s*)?(deactivated|blocked)|download\s*.*\.apk|install\s*.*\.apk|\.apk\b|aadhaar\s*pan\s*linking|sim\s*card\s*services\s*will\s*be\s*blocked|kyc\s*pending.*call|(rto\s*)?e[- ]?challan.*(pay|pending|court|link))\b/i;
const subscriptionTrapRegex = /\b(geek\s*squad.*(renew|charged|support)|norton.*(renew|debited|protection)|mcafee.*(renew|debited|protection)|amazon\s*prime.*(renew|charged|invoice)|auto-renew(ed)?\s*for\s*\$\d+|subscription\s*(has\s*)?auto-renewed|license\s*has\s*auto-renewed|call\s*(our\s*)?(billing\s*)?(helpdesk|support|cancellation|customer\s*desk).*to\s*(cancel|reverse|dispute)|call.*to\s*cancel\s*immediately)\b/i;
const refundOverpayRegex = /\b(accidentally\s*(sent|credited)|sent\s*(extra|\$\d+\s*extra).*(by\s*mistake|send\s*back|refund)|overpayment\s*(error|notice)|wire\s*back.*(excess|difference)|refund\s*(the\s*)?(difference|excess)|refund\s*error.*sent|mailed\s*a.*(cashier\s*)?cheque.*(wire|difference)|transfer\s*the\s*extra|send\s*back\s*the\s*extra|issued\s*an\s*official\s*bank\s*cheque.*extra)\b/i;
const prizeLotteryRegex = /\b(congratulations.*(won|winner)|sweepstakes\s*worth|claim\s*(your\s*)?(prize|winnings|cash\s*reward)|mega\s*jackpot|won\s*\$?\d+.*lottery|lucky\s*(grahak|draw)|pay\s*\$?\d+.*(processing|release|clearance)\s*fee|lottery\s*jeet\s*gaya|buy\s*\$?\d+\s*.*gift\s*card.*claim)\b/i;
const techRemoteRegex = /\b(trojan(\s*horse|\s*spyware)?(\s*virus)?\s*detected|critical\s*system\s*breach|windows\s*defender\s*blocked|microsoft\s*defender.*virus|call\s*(windows\s*|toll[- ]free\s*)?.*immediately|download\s*anydesk|install\s*anydesk|teamviewer|remote\s*(session|removal|access)\s*(required|to\s*clean)|remote\s*screen\s*access|clean\s*device)\b/i;
const utilityThreatRegex = /\b(notice\s*of\s*disconnection|disconnection\s*notice|(electricity|power|water|gas|service|broadband|internet)\s*(disconnection|shutoff|scheduled\s*for\s*shutoff|will\s*terminate|will\s*be\s*suspended|will\s*be\s*disconnected)|(shutoff|disconnection)\s*scheduled|will\s*(be|b)\s*(shutoff|terminated|disconnected)\s*(today|tonight|in\s*\d+\s*hr)|power\s*will\s*be\s*disconnected|bijli.*connection.*kat\s*jayega|past\s*due\s*balance.*call.*immediately|power\s*shutoff|electricity\s*shutoff|meter\s*will\s*(be|b)\s*shutoff|(bescom|msedcl|mseb|tata\s*power|bses|adani\s*electricity).*(disconnect|tonight|bill\s*update))\b/i;
const fakeJobRegex = /\b(remote\s*product\s*evaluators?|earn\s*((rs\.?|inr|₹|\$)\s*)?\d[\d,\s\-$to]*\s*(daily|per\s*day)|like\s*youtube\s*videos|video\s*like\s*karke|prepaid\s*task|telegram.*task|work\s*from\s*home.*(hiring|rating|hotels?|\$\d+|earn)|rating\s*hotels?|hotel\s*rating|refundable\s*(training|equipment|registration)?\s*(deposit|fee)|starter\s*kit\s*deposit|registration\s*fee.*start|ghar\s*baithe\s*kaam)\b/i;
const investmentSchemeRegex = /\b(cryptocurrency.*(trading|vip|returns?)|automated\s*(arbitrage\s*)?algorithm|daily\s*guaranteed\s*profit|guaranteed\s*(\d+%\s*)?(daily\s*)?(returns?|profit)|10x\s*returns\s*in\s*\d+\s*days|secret\s*crypto\s*trading\s*club|zero\s*risk\s*guaranteed\s*return|send\s*0\.\d+\s*eth.*get|multiply\s*(your\s*)?savings)\b/i;

const familyGreetingRegex = /\b(hi\s*mum|hi\s*mom|hey\s*mum|hey\s*mom|hello\s*mum|hello\s*mom|hey\s*dad|hi\s*dad|grandma|grandpa|grandchild|daughter|son)\b/i;
const newNumberRegex = /\b(new\s*number|broke\s*my\s*phone|dropped\s*my\s*phone|lost\s*my\s*phone|temporary\s*number|save\s*this\s*number|text\s*me\s*on\s*this|new\s*phone|can't\s*call\s*right\s*now|don'?t\s*call)\b/i;

const advisoryRegex = /\b(do\s*not|don'?t|never|no\s*one\s*will\s*ask\s*you\s*to)\s*(share|send|tell|give|provide|disclose)\s*(this|the|your|ur)?\s*(6[- ]digit\s*)?(code|otp(\s*pin)?|pin|passcode|digits)\b/gi;
const otpRequestRegex = /\b((share|send|tell|give|provide|read)\s*(me|us|back)?\s*(the|your|ur|this)?\s*(6[- ]digit\s*)?(code|otp(\s*pin)?|pin|passcode|digits)|enter\s*(your\s*)?(secret\s*)?(upi\s*)?pin\s*to\s*(receive|credit|claim|cancel|reverse)|code\s*(you\s*)?just\s*received\s*to\s*(cancel|reverse|verify|stop)|security\s*passcode\s*immediately\s*to\s*(reverse|cancel)|provide\s*to\s*representative\s*to\s*verify)\b/i;

const authorityRegex = /\b(internal\s*revenue\s*service|irs|federal\s*trade\s*commission|ftc|social\s*security\s*administration|ssa|hmrc|australian\s*taxation\s*office|ato|federal\s*police|sheriff|police\s*department|fbi|customs\s*and\s*border|microsoft\s*(support|security\s*alert|helpdesk|technician|warning|defender)|apple\s*support|windows\s*defender|geek\s*squad|arrest\s*warrant|criminal\s*charges?|threat\s*of\s*arrest|court\s*summons|asset\s*freeze|account\s*closure|jail\s*time|legal\s*action\s*taken)\b/i;
const untraceablePaymentRegex = /\b(gift\s*cards?|apple\s*gift\s*card|itunes\s*card|google\s*play\s*card|steam\s*card|target\s*gift\s*card|vanilla\s*visa|bitcoin|crypto|cryptocurrency|btc|usdt|eth|bitcoin\s*atm|western\s*union|moneygram|wire(\s*transfer)?|cash\s*in\s*mail|courier\s*pickup|prepaid\s*card|green\s*dot|need\s*\$?\d+.*for\s*(clearance|flight|tickets|emergency|hospital))\b/i;
const shortenerRegex = /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|ow\.ly|buff\.ly|rebrand\.ly)\/[a-zA-Z0-9_-]+/i;
const lookalikeRegex = /\b([a-zA-Z0-9-]+-(bank|paypal|usps|auspost|ups|fedex|amazon|apple|netflix|chase|wellsfargo|verify|security|login|update|sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|upi|kyc|aadhaar|pan|reward|cashback|indiapost|indpost|bescom|challan)|(bank|paypal|usps|auspost|ups|fedex|amazon|apple|netflix|chase|wellsfargo|verify|security|login|update|sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|upi|kyc|aadhaar|pan|reward|cashback|indiapost|indpost|bescom|challan)-[a-zA-Z0-9-]+)\.(com|net|org|in|co|xyz|top|link|live|info|example|site|online|club|click|vip|app|icu)\b/i;
const suspiciousTldRegex = /https?:\/\/[a-zA-Z0-9.-]+\.(xyz|top|tk|ml|ga|cf|click|loan|work|buzz|club|online|icu|vip)(\b|\/)/i;
const piiRegex = /\b(social\s*security\s*number|ssn|cvv|cvc|card\s*number|expiration\s*date|exp\s*date|driver'?s\s*licen[sc]e|passport\s*number|routing\s*number|direct\s*deposit\s*information|mothers?\s*maiden\s*name|date\s*of\s*birth|dob)\b/i;
const urgencyRegex = /\b(urgent|urgently|immediate|immediately|right\s*now|within\s+\d+\s+(minutes?|hours?|days?)|before\s*midnight|by\s*tonight|act\s*now|hurry|quickly|quick|asap|fast|promptly|final\s*notice|last\s*warning|expires?\s*(today|tonight)|deadline|action\s*required|suspended\s*today|account\s*suspension|immediate\s*action)\b/i;

const familyCategoryRegex = /\b(hi\s*mum|hi\s*mom|hey\s*dad|hello\s*mum|hello\s*mom|new\s*number|broke\s*my\s*phone|dropped\s*my\s*phone|lost\s*my\s*phone|grandson|granddaughter|daughter|son|grandma|grandpa|family\s*dinner)\b/i;
const taxCategoryRegex = /\b(tax\s*(refund|rebate)|irs|ato|hmrc|unpaid\s*taxes|tax\s*audit|taxation\s*office|revenue\s*service|police|cbi|ncb|crime\s*branch|trai|digital\s*arrest|arrest\s*warrant|narcotics|court\s*summons|lawsuit|national\s*insurance)\b/i;
const techCategoryRegex = /\b(microsoft|windows\s*defender|apple\s*support|geek\s*squad|norton|mcafee|antivirus|computer\s*virus|trojan|malware|anydesk|teamviewer|remote\s*access|remote\s*screen|firewall\s*breached|system\s*breach|tech\s*support|(subscription|annual)\s*renewal)\b/i;
const romanceCategoryRegex = /\b(soulmate|sweetheart|military\s*doctor|oil\s*rig|send\s*money\s*for\s*flight|my\s*love|darling|meet\s*you\s*in\s*person)\b/i;
const prizeCategoryRegex = /\b(lottery|winner|won|prize|sweepstakes|reward\s*points|jackpot|claim\s*reward|lucky\s*draw|congratulations\s*you\s*won|kbc\s*jio|cash\s*prize)\b/i;
const utilityCategoryRegex = /\b(electric|electricity|power|gas\s*bill|water\s*service|water\s*dept|broadband|fiber|spectrum|verizon|jio|airtel|sim\s*card|bijli|utility|shutoff|meter|disconnection|bescom|msedcl|mseb|tata\s*power|bses|adani\s*electricity)\b/i;
const deliveryCategoryRegex = /\b(parcel|package|redelivery|courier|postage|customs\s*fee|customs\s*duty|clearance\s*fee|usps|ups|fedex|auspost|australia\s*post|royal\s*mail|dhl|india\s*post|bluedart|blue\s*dart|dtdc|delhivery)\b/i;
const bankCategoryRegex = /\b(bank(\s*account)?|checking|savings|overdraft|wire|transfer|credit\s*card|debit\s*card|chase|wells\s*fargo|bank\s*of\s*america|bofa|citi|citibank|barclays|commbank|anz|nab|westpac|sbi|hdfc|icici|kotak|axis\s*bank|yono|rupay|pan\s*card|aadhaar|upi|qr\s*code|phonepe|google\s*pay|googlepay|gpay|paytm|netbanking|overpayment|cashier\s*cheque|cheque|fraud\s*(charge|alert|department)|security\s*passcode|pending.*charge|lock\s*card)\b/i;

function classifyCategory(combined: string): string {
  if (fakeJobRegex.test(combined) || investmentSchemeRegex.test(combined)) return "other";
  if (refundOverpayRegex.test(combined)) return "bank";
  if (familyCategoryRegex.test(combined)) return "relative in need";
  if (taxCategoryRegex.test(combined)) return "tax";
  if (techCategoryRegex.test(combined)) return "tech support";
  if (romanceCategoryRegex.test(combined)) return "romance";
  if (prizeCategoryRegex.test(combined)) return "prize";
  if (utilityCategoryRegex.test(combined)) return "utility";
  if (deliveryCategoryRegex.test(combined)) return "delivery";
  if (bankCategoryRegex.test(combined)) return "bank";
  return "other";
}

function getOutputCopy(category: string, severity: "HIGH" | "MEDIUM" | "LOW", isDamageControl: boolean) {
  if (isDamageControl) {
    return {
      headline: "Take containment steps right away.",
      what_this_is: "You shared information or sent money to an unverified sender. Immediate steps can help secure your accounts.",
      what_to_do_next: "1. Call your bank now to freeze your card or stop the transfer.\n2. Change passwords from another device.\n3. File a report at your national fraud hotline.",
      hold_off: "Call your bank now to freeze your accounts and stop any further transfers.",
      safe_alternative: "Change your passwords from a separate trusted device and report the incident.",
    };
  }

  if (severity === "LOW") {
    return {
      headline: "This looks like a standard update.",
      what_this_is: "This message matches everyday notifications like appointments, tracking updates, or requested sign-in codes.",
      what_to_do_next: "1. Review the details to ensure you were expecting them.\n2. Keep your codes private and never share them.\n3. Verify sender details if anything feels unfamiliar.",
      hold_off: "Nothing urgent found. Take your time and do not feel pressured to act immediately.",
      safe_alternative: "Double-check the sender details through an official website or your existing contacts.",
    };
  }

  const isMed = severity === "MEDIUM";
  switch (category) {
    case "bank":
      return isMed
        ? {
            headline: "Check this bank notice through your official app.",
            what_this_is: "This banking notice asks for fast action or verification. Verify your account status directly with your bank before responding.",
            what_to_do_next: "1. Do not use phone numbers or links in this message.\n2. Sign in to your regular banking app.\n3. Call the phone number on your bank card if unsure.",
            hold_off: "Do not share passwords, PIN numbers, or one-time codes with anyone who contacts you.",
            safe_alternative: "Check your account directly in your trusted banking app or call the number on your card.",
          }
        : {
            headline: "Do not reply or click the link.",
            what_this_is: "This message mimics a bank to gain access to your money. Legitimate banks do not ask for codes or passwords by SMS.",
            what_to_do_next: "1. Do not tap links or reply to the message.\n2. Call the number printed on the back of your card.\n3. Review your recent transactions online.",
            hold_off: "Do not tap message links, transfer money, or share any card PINs or passwords.",
            safe_alternative: "Call the trusted phone number printed on the back of your bank card.",
          };
    case "delivery":
      return isMed
        ? {
            headline: "Verify delivery notices through official tracking.",
            what_this_is: "Delivery notifications with short links or vague parcel notices can be deceptive. Check tracking through your merchant order history.",
            what_to_do_next: "1. Avoid clicking the link in this message.\n2. Look up the shipment in your original purchase receipt.\n3. Visit the carrier official website directly.",
            hold_off: "Do not enter card details or personal addresses on unfamiliar tracking web pages.",
            safe_alternative: "Open the carrier official website directly and enter your tracking code from your receipt.",
          }
        : {
            headline: "Do not pay redelivery fees from links.",
            what_this_is: "Carriers do not hold parcels for small surprise fees sent by text. These links lead to fake payment pages.",
            what_to_do_next: "1. Do not click the tracking link.\n2. Track your parcel on the official carrier site or app.\n3. Delete the message if you have no pending delivery.",
            hold_off: "Do not click tracking links or pay unexpected redelivery fees.",
            safe_alternative: "Track the item directly on the carrier official website or app using your original order number.",
          };
    case "utility":
      return isMed
        ? {
            headline: "Confirm utility billing notices independently.",
            what_this_is: "Utility alerts that press for quick payment should be checked against your current bill before you respond.",
            what_to_do_next: "1. Do not call numbers provided inside the alert.\n2. Review your last utility statement or online account.\n3. Contact the utility provider using their known phone line.",
            hold_off: "Do not send immediate wire payments or voucher codes to resolve utility notices.",
            safe_alternative: "Log in to your utility provider account directly or dial the number on your billing statement.",
          }
        : {
            headline: "Do not pay shutoff fees over the phone.",
            what_this_is: "Utility providers send written notices and do not demand gift cards or immediate wire payment to avoid shutoff.",
            what_to_do_next: "1. Do not make immediate payments through the link.\n2. Check your balance on your regular monthly bill.\n3. Call customer service using the number on your bill.",
            hold_off: "Do not make immediate card payments over the phone or buy gift cards to stop shutoffs.",
            safe_alternative: "Check your utility account online or call the customer service number on your last paper bill.",
          };
    case "prize":
      return isMed
        ? {
            headline: "Approach unexpected prize claims with caution.",
            what_this_is: "Draws, gifts, and rewards that ask for personal information or small claim fees are often promotional lures or scams.",
            what_to_do_next: "1. Do not give payment details or personal information.\n2. Ask yourself if you entered this promotion recently.\n3. Delete notifications that demand fees to claim rewards.",
            hold_off: "Do not pay any fee or deposit to release rewards, gifts, or contest prizes.",
            safe_alternative: "Ignore the notification or check the official company website to see if an official event exists.",
          }
        : {
            headline: "Do not send money to claim any prize.",
            what_this_is: "Legitimate prizes never require an upfront fee or tax deposit to release winnings. This is a payment trap.",
            what_to_do_next: "1. Do not send money, gift cards, or crypto.\n2. Delete the message and block the sender.\n3. Remember you cannot win a contest you never entered.",
            hold_off: "Do not pay any processing fee, tax deposit, or shipping fee to claim winnings.",
            safe_alternative: "Delete the message and remember legitimate lotteries never require payment to release prizes.",
          };
    case "tech support":
      return isMed
        ? {
            headline: "Do not call unverified tech support numbers.",
            what_this_is: "Security warnings and software renewal notices can be designed to panic you into calling a bogus helpline.",
            what_to_do_next: "1. Close the message or alert window without clicking links.\n2. Run your built-in device security scanner.\n3. Ask a family member or trusted local technician for help.",
            hold_off: "Do not install unknown support programs or provide passwords over the phone.",
            safe_alternative: "Consult an authorized repair center or speak with a knowledgeable family member.",
          }
        : {
            headline: "Do not give screen access or call the number.",
            what_this_is: "Tech companies do not send popups or texts asking you to call for computer repair. They want remote access to your device.",
            what_to_do_next: "1. Close the browser window or restart your device.\n2. Do not grant remote screen access to anyone.\n3. Have a trusted local professional inspect your device.",
            hold_off: "Do not grant screen access, install remote software, or give callers your computer password.",
            safe_alternative: "Shut down your computer or ask a family member or local technician to inspect it in person.",
          };
    case "relative in need":
      return isMed
        ? {
            headline: "Confirm the identity of family contacts.",
            what_this_is: "Messages claiming to come from friends or family from unknown numbers or accounts require personal confirmation.",
            what_to_do_next: "1. Do not send cash or make transfers based on text alone.\n2. Reach out through their known phone number or social account.\n3. Ask a personal question only they would know.",
            hold_off: "Do not send money or share account details until you verify their voice in person or on the phone.",
            safe_alternative: "Ring the person on their known telephone number or ask another family member.",
          }
        : {
            headline: "Call your family member on their old number.",
            what_this_is: "Scammers pretend to be children or grandchildren with a lost phone to request urgent money. Confirm their voice first.",
            what_to_do_next: "1. Do not send money or gift cards.\n2. Call their regular phone number that you already have saved.\n3. Ask another family member to confirm where they are.",
            hold_off: "Do not send funds or purchase vouchers until you have spoken to them directly.",
            safe_alternative: "Call the relative on their original phone number that was already saved in your contacts.",
          };
    case "romance":
      return isMed
        ? {
            headline: "Take time before helping online contacts financially.",
            what_this_is: "Online acquaintances who share personal problems and bring up money should be treated with healthy hesitation.",
            what_to_do_next: "1. Keep financial and personal details completely private.\n2. Never send emergency funds to someone you have not met in person.\n3. Discuss the conversation with a family member.",
            hold_off: "Do not send electronic funds, gift vouchers, or parcels to online acquaintances.",
            safe_alternative: "Discuss the situation openly with a close relative or confidant before considering any assistance.",
          }
        : {
            headline: "Do not send funds to online acquaintances.",
            what_this_is: "People met on dating apps or social media who invent emergencies are almost always running financial scams.",
            what_to_do_next: "1. Do not transfer funds or send vouchers.\n2. Share the conversation with someone you trust.\n3. Stop contact if they keep asking for financial help.",
            hold_off: "Do not send wire transfers, cryptocurrency, or gift cards to someone you have only met online.",
            safe_alternative: "Talk through the situation with a trusted friend or family member before making any financial decisions.",
          };
    case "tax":
      return isMed
        ? {
            headline: "Verify official government notices independently.",
            what_this_is: "Official tax and revenue departments contact citizens through postal mail, not sudden messages requesting urgent settlement.",
            what_to_do_next: "1. Do not call telephone numbers listed in the alert.\n2. Check your filing status on the official revenue portal.\n3. Contact the department using their published directory.",
            hold_off: "Do not disclose identification numbers or initiate payments under pressure.",
            safe_alternative: "Look up the official tax agency phone number on their verified government website and call them.",
          }
        : {
            headline: "Hang up on threats and do not transfer money.",
            what_this_is: "Government and law enforcement agencies never demand instant payment or threaten video call arrest. Real officers do not act this way.",
            what_to_do_next: "1. Disconnect any active call immediately.\n2. Do not send wire transfers, UPI, or crypto.\n3. Contact your local police or official agency directly.",
            hold_off: "Do not transfer money, share Aadhaar or tax IDs, or stay on video calls under threat of arrest.",
            safe_alternative: "Disconnect the call and verify independently through your local police station or official government portal.",
          };
    default:
      return isMed
        ? {
            headline: "Pause and verify this unusual request.",
            what_this_is: "The message contains unexpected requests for action, payment, or details. It is safer to confirm who sent it first.",
            what_to_do_next: "1. Do not click links or respond immediately.\n2. Reach out to the sender using a phone number you already know.\n3. Ask a family member for a second opinion.",
            hold_off: "Pause before clicking unfamiliar links, sharing personal details, or transferring funds.",
            safe_alternative: "Reach out to the organization or person using contact information from a trusted previous bill or address book.",
          }
        : {
            headline: "Do not reply or click the link.",
            what_this_is: "The sender is using pressure tactics or suspicious links to access your money or personal accounts.",
            what_to_do_next: "1. Do not click links or send any payment.\n2. Verify the request through an independent official contact.\n3. Block the sender if they continue reaching out.",
            hold_off: "Do not click links, send money, or share private personal information.",
            safe_alternative: "Verify the request through an established contact method you know and trust.",
          };
  }
}

export function analyzeMessageLocally(
  text: string,
  country = "IN",
  incidentId?: string
): IncidentResult {
  const combined = text.trim();
  const signals: string[] = [];
  let total = 0;
  let isDamageControl = false;

  const addSignal = (weight: number, desc: string) => {
    total += weight;
    signals.push(desc);
  };

  if (damageControlRegex.test(combined)) {
    isDamageControl = true;
    addSignal(60, "user states funds were transferred, sensitive codes shared, or links opened");
  }
  if (digitalArrestRegex.test(combined)) {
    addSignal(60, "threatens digital arrest, narcotics seizure, or immediate law enforcement action");
  }
  if (upiQrRegex.test(combined)) {
    addSignal(60, "requests QR code scan or UPI PIN entry to supposedly receive funds");
  }
  if (familyGreetingRegex.test(combined) && newNumberRegex.test(combined)) {
    addSignal(60, "claims to be a family member texting from an unfamiliar or replacement number");
  }
  if (techRemoteRegex.test(combined)) {
    addSignal(60, "claims device infection and prompts remote desktop software installation");
  }
  if (subscriptionTrapRegex.test(combined)) {
    addSignal(60, "fictitious auto-renewal invoice providing a fraudulent cancellation helpline");
  }
  if (refundOverpayRegex.test(combined)) {
    addSignal(60, "claims an accidental overpayment and demands the difference be sent back");
  }
  if (prizeLotteryRegex.test(combined)) {
    addSignal(60, "claims lottery or sweepstakes win requiring upfront fees or deposits");
  }
  if (utilityThreatRegex.test(combined)) {
    addSignal(60, "threatens immediate electricity, power, or utility disconnection");
  }
  if (fakeJobRegex.test(combined)) {
    addSignal(60, "promises high work-from-home earnings while demanding starter deposits or fees");
  }
  if (investmentSchemeRegex.test(combined)) {
    addSignal(60, "promises guaranteed crypto or investment trading returns");
  }
  if (kycPanRegex.test(combined)) {
    addSignal(60, "demands immediate KYC, PAN, or Aadhaar update with threat of deactivation");
  }
  if (deliveryFeeRegex.test(combined)) {
    addSignal(60, "demands payment of redelivery fee, postage charge, or customs duty");
  }
  const sanitizedOtp = combined.replace(advisoryRegex, "");
  if (otpRequestRegex.test(sanitizedOtp)) {
    addSignal(30, "requests a private one-time verification code, pin, or password");
  }
  if (bankSecurityRegex.test(combined)) {
    addSignal(60, "claims banking card or account is suspended or compromised");
  }
  if (untraceablePaymentRegex.test(combined)) {
    addSignal(30, "asks for untraceable payment via gift card, cryptocurrency, or wire transfer");
  }
  if (authorityRegex.test(combined)) {
    addSignal(25, "claims official government or legal authority with threats of arrest or account closure");
  }
  if (shortenerRegex.test(combined)) {
    addSignal(20, "uses a hidden shortened link to obscure destination");
  } else if (lookalikeRegex.test(combined) || suspiciousTldRegex.test(combined)) {
    addSignal(35, "uses an imitation domain or suspicious website extension");
  }
  if (piiRegex.test(combined)) {
    addSignal(20, "requests sensitive identity, banking, or credit credentials");
  }
  if (urgencyRegex.test(combined)) {
    addSignal(15, "demands immediate action or threatens quick consequences");
  }

  const score = Math.min(total, 100);
  const severity: "HIGH" | "MEDIUM" | "LOW" =
    score >= 60 ? "HIGH" : score >= 30 ? "MEDIUM" : "LOW";
  const category = classifyCategory(combined);
  const copy = getOutputCopy(category, severity, isDamageControl);
  const normCountry = (country || "US").toUpperCase();
  const hl = HOTLINES[normCountry] || HOTLINES.US;

  const holdOff =
    signals.length > 0 && /nothing urgent found/i.test(copy.hold_off)
      ? `A warning sign was found: ${signals[0]}. Pause before clicking or paying, and verify the request through the official website or phone number.`
      : copy.hold_off;

  return {
    incident_id: incidentId || `inc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: "NEW",
    severity,
    category,
    signals,
    headline: copy.headline,
    what_this_is: copy.what_this_is,
    what_to_do_next: copy.what_to_do_next,
    hold_off: holdOff,
    safe_alternative: copy.safe_alternative,
    hotline: hl.number,
    hotline_name: hl.name,
    hotline_phone: hl.number,
    hotline_url: hl.url,
    country: hl.country,
    created_at: new Date().toISOString(),
  };
}
