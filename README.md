# AskMe

AskMe is an open-source, privacy-first message triage tool built for older adults and families. Drop in a suspicious screenshot or paste an unexpected text to get calm, actionable guidance:

1. **What to hold off on right now**: Immediate containment advice before clicking links or sending money.
2. **Recommended next steps**: Short, numbered steps to verify the sender safely.
3. **A safe alternative action**: Direct official channels to confirm the request independently.
4. **Official national fraud hotline**: One-tap phone dialer and verified government reporting link (US FTC, UK Action Fraud, India 1930, Australia Scamwatch, Canada CAFC, NZ NetSafe).

Live app: [sentry-security-krisnakk.netlify.app](https://sentry-security-krisnakk.netlify.app)

## How It Works

### Check a Message
- **Screenshot or photo**: Drag, paste, or upload an SMS, email, WhatsApp, or popup screenshot. Text extraction runs directly in the browser using a local Tesseract worker, keeping images private on the device.
- **Paste text**: Paste suspicious links, messages, or call notes into the checker.
- **Sample scenarios**: Walk through common fraud patterns across banking, delivery fees, tech support, and tax threats.
- **Device history & family linking**: Review recent checks stored locally on the device and link with a family caregiver using a 6-character invite code.

### Caregiver Portal
- Sign up, sign in, or launch the demo caregiver account at `/caregiver`.
- View flagged alerts filtered by status (`ALL`, `NEW`, `ACKNOWLEDGED`, `RESOLVED`) or search by warning sign.
- Generate 6-character single-use pairing codes to link family devices.

## Architecture

- **Zero-Cost Standalone Production Mode (Default)**: The static Next.js frontend bundles a deterministic TypeScript risk engine (`frontend/lib/analyzer.ts`), browser OCR (`tesseract.js`), and local caregiver state (`frontend/lib/standalone.ts`). It deploys directly to Netlify or any static host with no backend server or cloud bill.
- **Deterministic Go Engine**: All classification rules in `internal/risk/` and `frontend/lib/analyzer.ts` are deterministic weighted regular expressions. There are no LLM token charges, zero external AI calls, and no hallucinated phone numbers.
- **Optional Go Backend & AWS Stack**: `cmd/devserver` provides an in-memory Go API server for local development or self-hosting. AWS Terraform and Lambda deployment code is preserved as comments in `infra/` and `Makefile` for anyone who chooses to host on AWS (see [DEPLOY.md](DEPLOY.md)).

## Scam Categories Covered

- **Delivery Fee Redirection**: Parcel hold alerts demanding redelivery or customs fees.
- **Banking Phishing**: Fake card suspension alerts, unblock links, and OTP/PIN theft.
- **Family Impersonation**: Messages from unfamiliar numbers claiming a relative lost their phone and needs emergency cash.
- **Tech Support Traps**: Fake virus popups or renewal invoices asking callers to grant remote screen access.
- **Utility Disconnection**: Sudden electricity, water, or telecom shutoff threats demanding immediate transfers or gift cards.
- **Prize and Advance-Fee Traps**: Sweepstakes or lottery claims asking for processing fees.
- **Legal and Authority Threats**: IRS, HMRC, ATO, police, or digital arrest intimidation demands.
- **Online Contact Requests**: Emergency wire transfer or gift voucher demands from online acquaintances.

## Local Development

### Prerequisites

- Go 1.22 or newer
- Node.js 18 or newer

### Run Locally

Start both the local Go backend (`http://localhost:8080`) and Next.js frontend (`http://localhost:3000`):

```bash
make dev
```

Or run only the frontend in standalone mode:

```bash
cd frontend
npm install
npm run dev
```

### Tests & Verification

Run the Go unit tests and 100+ scam/benign evaluation suite:

```bash
make test
make cases
```

Run frontend typechecks and Vitest tests:

```bash
cd frontend
npm run check
npm test
```

## Deployment

AskMe deploys to Netlify out of the box with zero cloud dependencies. If you want to deploy the optional AWS Lambda/DynamoDB/Cognito backend instead, follow the step-by-step instructions in [DEPLOY.md](DEPLOY.md).

## Contributing

Suggestions, bug reports, new scam test cases, and rule improvements are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

MIT
