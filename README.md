# AskMe

**AskMe** is a dual-mode scam detection and family alert platform built with a **Go 1.24 + AWS Serverless (Terraform)** backend and a **Next.js 15 / TypeScript** frontend. Users upload suspicious screenshots or paste messages to verify UPI links, digital arrest threats, fake payment receipts, and phishing domains before acting — with one-tap escalation to verified regional cyber-crime helplines (such as India **1930**, US FTC, UK Action Fraud, and Australia Scamwatch).

- **Live Demo:** [aaskme.vercel.app](https://aaskme.vercel.app)
- **API Specification:** [openapi.yaml](openapi.yaml)
- **Infrastructure & Deploy Guide:** [DEPLOY.md](DEPLOY.md)

---

## Architecture Overview

AskMe supports both a full **AWS Serverless Production Stack** (provisioned with modular Terraform across 5 modules) and a **Zero-Cost Standalone Mode** that mirrors the deterministic analyzer in WebAssembly/TypeScript for edge or static hosting.

```mermaid
flowchart LR
  User["Browser / PWA Share Target"] -->|"Static App (HTTPS)"| CF["CloudFront + S3 OAC"]
  User -->|"1. POST /api/presign"| APIGW["API Gateway HTTP API"]
  APIGW --> Presign["Lambda: presign (ARM64 Go)"]
  User -->|"2. Direct PUT (SSE-AES256)"| S3Up["S3 Uploads (1-day TTL)"]
  User -->|"3. POST /api/intake"| APIGW
  APIGW --> Intake["Lambda: intake"]
  Intake --> DDBInc[("DynamoDB: incidents\n(GSI + TTL)")]
  Intake --> SQS["SQS: analysis queue"]
  SQS -->|"Batch = 1"| Worker["Lambda: analysis (256 MB)"]
  SQS -.->|"3 failures"| DLQ["SQS DLQ + CW Alarm"]
  Worker --> OCR["Textract / Client OCR"]
  Worker --> NLP["Comprehend (SSM capped) + Risk Engine"]
  Worker --> DDBInc
  Worker -->|"High risk"| Notify["SNS Topic + Telegram Bot"]
  EB["EventBridge Cron\n(09:00 UTC Daily)"] --> Digest["Lambda: digest"]
  Digest --> Notify
  Caregiver["Caregiver Dashboard"] -->|"Cognito JWT"| APIGW
  APIGW -->|"JWT Authorizer"| CG["Lambdas: list / status / invite"]
  CG --> DDBInc
  CG --> DDBLinks[("DynamoDB: links\n(GSI senior_id)")]
```

---

## AWS Implementation (Terraform + Go 1.24 ARM64)

All cloud infrastructure is defined as reusable Terraform modules under [`infra/`](infra/main.tf) (`storage`, `data`, `auth`, `notify`, `api`), targeting Amazon Linux 2023 (`provided.al2023`) on **Graviton2 (`arm64`)** for low cold-start latency and cost efficiency.

### 1. Compute (`cmd/*` -> 9 Go ARM64 Lambdas)
| Lambda | Trigger | Memory / Timeout | Responsibility |
| :--- | :--- | :--- | :--- |
| [`presign`](cmd/presign/main.go) | `POST /api/presign` | 128 MB / 10s | Issues short-lived scoped S3 `PUT` URLs for direct client screenshot uploads |
| [`intake`](cmd/intake/main.go) | `POST /api/intake` | 128 MB / 10s | Validates submissions, persists `ANALYZING` state to DynamoDB, enqueues SQS work |
| [`analysis`](cmd/analysis/main.go) | SQS Event Mapping | 256 MB / 60s | Runs Textract OCR, optional Comprehend NLP, deterministic risk scoring, SNS/Telegram fanout |
| [`caregiver_list`](cmd/caregiver_list/main.go) | `GET /api/incidents`, `GET /api/caregiver/incidents`, `GET /api/health` | 128 MB / 10s | Queries single incidents and JWT-authorized caregiver incident feeds |
| [`caregiver_status`](cmd/caregiver_status/main.go) | `POST /api/caregiver/status` | 128 MB / 10s | Updates incident triage status (`NEW`, `ACKNOWLEDGED`, `RESOLVED`) |
| [`caregiver_invite`](cmd/caregiver_invite/main.go) | `POST /api/caregiver/invites`, `GET/DELETE /api/caregiver/links` | 128 MB / 10s | Manages 6-character pairing invites and linked device relationships |
| [`senior_pair`](cmd/senior_pair/main.go) | `POST /api/senior/pair` | 128 MB / 10s | Consumes single-use caregiver pairing tokens from family devices |
| [`digest`](cmd/digest/main.go) | EventBridge Scheduler | 128 MB / 30s | Daily `09:00 UTC` summary notification of unresolved family alerts via SNS |
| [`telegram_hook`](cmd/telegram_hook/main.go) | `POST /telegram/hook` | 128 MB / 10s | Processes Telegram bot webhook callbacks authenticated via SSM secret |

### 2. API Gateway, Cognito Identity & Edge Delivery
- **HTTP API Gateway v2 ([`routes.tf`](infra/modules/api/routes.tf))**: Routes public senior flows (`POST /api/presign`, `POST /api/intake`, `GET /api/incidents`, `POST /api/senior/pair`) alongside caregiver endpoints protected by an **Amazon Cognito JWT Authorizer** (`aws_apigatewayv2_authorizer`).
- **Route-Level Throttling ([`throttling.tf`](infra/modules/api/throttling.tf))**: Enforces burst/rate limits (`burst = 5`, `rate = 2.0 req/s`) on mutation routes (`/api/intake`, `/api/presign`, `/api/senior/pair`) to protect downstream quotas.
- **Amazon Cognito ([`auth/main.tf`](infra/modules/auth/main.tf))**: Email-verified User Pool with SRP authentication, password complexity rules, and `prevent_user_existence_errors = "ENABLED"`.
- **CloudFront + S3 Origin Access Control ([`cloudfront.tf`](infra/modules/api/cloudfront.tf))**: Serves private S3 static assets through OAC (`sigv4`), injects security headers (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Content-Security-Policy), and executes a `cloudfront-js-2.0` viewer-request function to rewrite extensionless Next.js routes.

### 3. Persistence, Queuing & Storage Privacy
- **S3 Privacy-by-Design ([`storage/main.tf`](infra/modules/storage/main.tf))**: Both `frontend` and `uploads` buckets block all public ACLs/policies and enforce `AES256` server-side encryption. Submitted screenshots carry a **1-day expiration lifecycle policy (`expire-screenshots-after-one-day`)** so user media is purged automatically.
- **DynamoDB On-Demand Tables ([`incidents.tf`](infra/modules/data/incidents.tf), [`links.tf`](infra/modules/data/links.tf))**:
  - `incidents` (`PAY_PER_REQUEST`, encryption at rest, TTL enabled, GSI `status-created_at-index` for chronological caregiver triage).
  - `links` (`PAY_PER_REQUEST`, composite key `caregiver_id` / `senior_id`, TTL enabled, inverted GSI `senior_id-index`).
- **Async Resilience ([`queue.tf`](infra/modules/notify/queue.tf))**: `analysis` SQS queue (`120s` visibility timeout) redrives messages failing 3 times into a 14-day `analysis-dlq` monitored by a CloudWatch alarm (`ApproximateNumberOfMessagesVisible > 0`).

### 4. FinOps & AWS Cost Engineering Guardrails
- **Terraform Free-Tier Linter ([`cmd/costguard`](cmd/costguard/main.go), [`internal/costguard`](internal/costguard))**: Scans Terraform HCL sources and `terraform plan` JSON before deployment to block high-cost primitives (e.g., NAT Gateways, provisioned throughput).
- **AWS Budgets Cap ([`budget.tf`](infra/modules/notify/budget.tf))**: Enforces a strict `$1.00 USD/month` cost budget with notifications at `80%` actual and `100%` forecasted spend.
- **SSM Daily Quotas & CloudWatch Retention ([`ssm.tf`](infra/modules/notify/ssm.tf), [`logs.tf`](infra/modules/notify/logs.tf))**: Caps daily Textract and Comprehend calls at `100/day` (`daily_cap_textract`, `daily_cap_comprehend`), stores Telegram secrets as `SecureString` KMS-encrypted parameters, and bounds CloudWatch log group retention to `7` days.

> **Why `infra/main.tf` is commented out by default:** Zero-cost guardrails disable live Terraform provisioning on clone so forks never incur accidental AWS spend. Uncommenting `infra/main.tf`, `infra/outputs.tf`, and `Makefile` AWS targets provisions the full stack (see [DEPLOY.md](DEPLOY.md)).

---

## Core Product & Client-Side Defenses

- **Browser OCR + Server Textract Hybrid (`frontend/lib/ocr.ts`)**: Extracts SMS, WhatsApp, email, and popup text locally inside a Web Worker (`tesseract.js`) when running standalone, or uploads to S3 + Textract when connected to AWS.
- **QR Payload Decoding (`frontend/lib/qr.ts`)**: Decodes `upi://pay`, `tez://upi/pay`, and phishing URLs embedded inside QR code screenshots via `jsQR`.
- **Payment Receipt Forensics (`frontend/lib/receipt-forensics.ts`)**: Scans raw PNG/JPEG header bytes *before* canvas downscaling to flag image-editing signatures (`Adobe Photoshop`, `Canva`, `PicsArt`, `Snapseed`, `GIMP`, `Figma`, `PixelLab`) on UPI confirmation screenshots.
- **Live RDAP Domain Age Lookup (`frontend/lib/india-data.ts`)**: Queries public RDAP registries directly from the browser (`https://rdap.org/domain/...`) to surface domain registration age and flag newly registered phishing domains (`< 60 days`).
- **India-First Scam Coverage & Tools**:
  - **Quick Link / Handle / Helpline Inspector (`/directory`)**: Identifies `.apk` sideload traps, shorteners (`bit.ly`, `tinyurl`), punycode (`xn--`), `@` URL spoofs, raw IP links, UPI collect handles, and verified Indian bank/cyber helplines (`1930`, Sanchar Saathi Chakshu).
  - **Hindi Audio & Copy (`/check`)**: Instant `English / हिन्दी` toggle on verdicts and speech readout (`hi-IN` / `en-US`).
  - **Emergency Recovery & 1930 Incident Note (`/recovery`)**: Action checklists paired with a downloadable `askme-1930-report.txt` summary and WhatsApp family sharing.
  - **Installable PWA Share Target (`frontend/public/manifest.webmanifest`)**: Accepts shared text and URLs directly into `/check`.

---

## Repository Layout

```text
.
├── cmd/                # Go entrypoints (9 AWS Lambda handlers + devserver, costguard, deploy, smoke)
├── internal/           # Shared Go packages (risk, quota, costguard, store, comprehend, textract, telegram, pairing)
├── infra/              # Modular Terraform stack (api, auth, data, notify, storage)
├── frontend/           # Next.js 15 static-exported UI, Tesseract/jsQR/RDAP/forensics modules & Vitest suite
├── testdata/           # 100+ scam/benign test cases & synthetic screenshots for accuracy regression testing
├── openapi.yaml        # OpenAPI 3.0.3 API specification
└── DEPLOY.md           # Step-by-step static, local Go, and AWS deployment instructions
```

---

## Local Development & Verification

### Prerequisites
- Go `1.24+` (or `1.22+` compatible)
- Node.js `18+`

### Run Locally
```bash
# Start both local Go API backend (:8080) and Next.js frontend (:3000)
make dev

# Or run frontend standalone
cd frontend && npm install && npm run dev
```

### Run Full Test & Cost Verification
```bash
# Go unit & race tests across internal packages
go test -race -count=1 ./internal/...

# Risk engine scam/benign benchmark suite
make cases

# Frontend TypeScript check, static export build, WCAG contrast & bundle budget tests
cd frontend && npm run check && npm run build && npm test

# Terraform FinOps validation (static HCL scan)
go run ./cmd/costguard
```

---

## Contributing & License

Contributions and new scam test cases are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

Licensed under the **MIT License**.
