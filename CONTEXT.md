# AskMe Architecture Notes

AskMe helps older adults check suspicious screenshots or messages for fraud and optionally share alerts with a trusted caregiver.

## Repository Structure
- `cmd/`: Go CLI tools, devserver, and optional AWS Lambda handlers
  - `cmd/devserver`: Local HTTP API server with in-memory stores
  - `cmd/deploy`: Frontend build and Netlify static deployment helper (AWS steps commented)
  - `cmd/golive`, `cmd/preflight`, `cmd/status`, `cmd/teardown`, `cmd/costguard`: Optional AWS operational utilities (disabled by default)
  - `cmd/seed`, `cmd/smoke`, `cmd/gen_cases`: Fixture generation and verification tools
  - `cmd/{presign,intake,analysis,caregiver_list,caregiver_status,digest,telegram_hook,caregiver_invite,senior_pair}`: Serverless Lambda handlers
- `internal/`: Core Go domain logic
  - `internal/risk`: Weighted scam signal matching, scoring, category classification, and wording lint
  - `internal/hotline`: Official national fraud hotlines (US, UK, IN, AU, CA, NZ)
  - `internal/store`, `internal/pairing`, `internal/caregiver`, `internal/telegram`, `internal/router`, `internal/quota`, `internal/costguard`, `internal/logging`, `internal/awsconfig`, `internal/comprehend`, `internal/textract`
- `frontend/`: Next.js static export app
  - `frontend/lib/analyzer.ts`: Client-side deterministic analyzer mirroring `internal/risk`
  - `frontend/lib/standalone.ts`: Local caregiver feed, invite pairing, and auth persistence for zero-AWS hosting
  - `frontend/lib/ocr.ts`: Browser Tesseract OCR worker using local `/tesseract/eng.traineddata.gz`
- `infra/`: Terraform AWS stack (commented out in `main.tf` and `outputs.tf` by default)
- `testdata/`: Evaluation suite (`cases/` and `holdout/`) and sample screenshots
- `openapi.yaml`: API schema

## Common Commands
- `make dev`: Run local Go devserver + Next.js dev server
- `make test`: Run Go tests and frontend Vitest suite
- `make cases`: Run the risk case evaluation suite
- `make build`: Build Next.js static export in `frontend/build`
- `make check`: Format Go code, run `go vet`, and run TypeScript typecheck
