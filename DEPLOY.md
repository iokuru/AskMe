# AskMe Deployment Guide

AskMe runs in **Zero-Cost Standalone Mode** by default so the live application works completely free on Netlify (or any static host) without an AWS account or billing risk.

## Option 1: Zero-Cost Production Deployment on Netlify (Default)

No backend server or cloud database is required. Browser OCR (`tesseract.js`) and the deterministic risk engine run client-side, and `frontend/public/config.json` ships preconfigured with `"standalone": true`.

1. Install dependencies and build the static bundle:
   ```bash
   cd frontend
   npm ci
   npm run build
   ```
2. Deploy `frontend/build` to Netlify:
   ```bash
   netlify deploy --prod --dir=frontend/build
   ```
3. Security headers and Content Security Policy rules are picked up automatically from `frontend/public/_headers` and `netlify.toml`.

## Option 2: Running with the Go Backend (`cmd/devserver`)

If you want a centralized HTTP API for multi-device sharing without AWS:

1. Start the Go server (`backend-only` skips spawning `next dev`):
   ```bash
   go run ./cmd/devserver -backend-only
   ```
2. Set `"api_url": "http://localhost:8080"` (or your hosted Go server URL) and `"standalone": false` in `frontend/public/config.json`.
3. Update `connect-src` in `frontend/public/_headers` to allow your backend origin, then rebuild and deploy `frontend/build`.

## Option 3: Optional AWS Serverless Deployment (Disabled by Default)

AWS deployment code is commented out across `infra/`, `Makefile`, `scripts/dev.ps1`, `cmd/deploy/main.go`, and `cmd/golive/main.go` so no paid AWS resources are created accidentally.

If you want to deploy AskMe to your own AWS account (API Gateway HTTP API, ARM64 Lambdas, DynamoDB on-demand, S3, SQS, SNS, Cognito, CloudFront):

### Prerequisites
- Go 1.23+, Node.js 18+, Terraform 1.5+, and AWS CLI configured (`aws sts get-caller-identity`).

### Steps to Re-Enable AWS Deployment
1. **Uncomment Terraform infrastructure**:
   - Open `infra/main.tf` and uncomment the `locals` and `module` blocks (`storage`, `data`, `auth`, `notify`, `api`).
   - Open `infra/outputs.tf` and uncomment the output blocks.
2. **Uncomment AWS CLI & Go deployment workflows**:
   - In `Makefile` (or `scripts/dev.ps1` on Windows), uncomment `preflight`, `go-live`, `status`, `teardown`, `build-lambdas`, `deploy`, `costguard`, `telegram-hook`, `plan`, `apply`, `destroy`, and `smoke-live`.
   - In `cmd/deploy/main.go` (or `cmd/golive/main.go` for one-command provisioning), uncomment the full AWS deployment block at the bottom of the file and invoke it from `main()`.
3. **Configure environment inputs**:
   ```bash
   cp inputs.example.json inputs.local.json
   ```
   Fill in `aws_profile`, `aws_region`, `caregiver_email`, `budget_alert_email`, `allowed_origin`, and optional Telegram credentials. Set `use_comprehend: "off"` and `ocr_mode: "browser"` unless you intentionally want AWS Comprehend/Textract enabled.
4. **Build ARM64 Lambdas & apply Terraform**:
   ```bash
   go run ./cmd/build -frontend
   terraform -chdir=infra init
   terraform -chdir=infra apply
   ```
5. **Configure frontend for your AWS endpoints**:
   Read Terraform outputs (`terraform -chdir=infra output`) into `frontend/public/config.json`:
   ```json
   {
     "api_url": "<terraform output api_url>",
     "user_pool_id": "<terraform output user_pool_id>",
     "user_pool_client_id": "<terraform output user_pool_client_id>",
     "region": "<aws_region>",
     "ocr_mode": "browser",
     "standalone": false
   }
   ```
   Add your `api_url` and S3 uploads bucket host to `connect-src` in `frontend/public/_headers`, rebuild `frontend/build`, and deploy to Netlify or S3/CloudFront.
6. **Clean up AWS resources anytime**:
   Run `go run ./cmd/teardown` (or `terraform -chdir=infra destroy`) to empty S3 buckets and destroy the stack.
