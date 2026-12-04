# Contributing to AskMe

Thank you for contributing to AskMe. AskMe helps older adults and families triage suspicious texts and screenshots with calm, deterministic guidance.

## Ways to Contribute

### 1. Adding New Scam Test Cases

Scam wording changes frequently. To add coverage for a new fraud pattern:

1. Add a JSON test file to `testdata/cases/` containing:
   - `id`: Unique case identifier (for example `utility-threat-clean`)
   - `input_text`: Realistic message text
   - `context`: Channel context (for example `SMS notification`)
   - `source`: `text` or `screenshot`
   - `expected_level`: `high`, `medium`, or `low`
   - `expected_category`: `bank`, `delivery`, `utility`, `prize`, `tech support`, `relative in need`, `romance`, `tax`, or `other`
   - `required_signals`: Array of rule IDs that should match
2. Run `make cases` to verify the Go evaluation suite passes.

### 2. Updating Detection Rules

Keep both rule engines in sync when adding or tuning rules:
- Go backend rules: `internal/risk/` (`scams.go`, `links.go`, `otp.go`, `family.go`, `authority.go`, `payment.go`, `pii.go`, `urgency.go`, `score.go`, `category.go`)
- Browser standalone engine: `frontend/lib/analyzer.ts`

Guidelines:
- Keep all detection deterministic and reproducible.
- Keep user-facing advice calm, concise, and free of technical jargon or victim-blaming language (`internal/risk/lint.go`).

### 3. Improving Frontend Accessibility

Frontend source lives in `frontend/`:
- Built with Next.js static export and TypeScript.
- Typography and palette tokens in `frontend/styles/tokens.css` must continue passing the WCAG AAA contrast suite (`frontend/tests/contrast.test.ts`).
- Keep interactive controls clear on 360px mobile screens through desktop.

## Submitting Changes

1. Fork the repository and create a feature branch.
2. Run checks before opening a pull request:
   ```bash
   make check
   make test
   make cases
   ```
3. Push your branch and open a Pull Request describing what changed and why.
