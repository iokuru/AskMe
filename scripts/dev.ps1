param(
    [string]$Command = "dev"
)

$ErrorActionPreference = "Stop"

switch ($Command) {
    "build" {
        Push-Location frontend
        npm run build
        Pop-Location
    }
    "test" {
        go test ./...
        Push-Location frontend
        npm test
        Pop-Location
    }
    "dev" {
        go run ./cmd/devserver
    }
    "seed" {
        go run ./cmd/seed
    }
    "smoke" {
        go run ./cmd/smoke
    }
    "check" {
        gofmt -s -w .
        go vet ./...
        Push-Location frontend
        npm run check
        Pop-Location
    }
    "clean" {
        go run ./cmd/build -clean
    }
    # Optional AWS deployment commands (disabled by default; see DEPLOY.md to enable):
    # "build-lambdas" { go run ./cmd/build }
    # "smoke-live"    { go run ./cmd/smoke -live }
    # "telegram-hook" { go run ./cmd/telegram_set_webhook }
    # "deploy"        { go run ./cmd/costguard; go run ./cmd/deploy }
    # "preflight"     { go run ./cmd/preflight }
    # "go-live"       { go run ./cmd/golive }
    # "status"        { go run ./cmd/status }
    # "teardown"      { go run ./cmd/teardown }
    # "costguard"     { go run ./cmd/costguard }
    default {
        Write-Error "Unknown command: $Command. Available: build, test, dev, seed, smoke, check, clean"
    }
}
