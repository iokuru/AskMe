.PHONY: all build test cases dev seed clean check smoke

all: build test

cases:
	go test -v ./internal/risk -run TestExecuteCaseSuite

build:
	cd frontend && npm run build

test:
	go test ./...
	cd frontend && npm test

dev:
	go run ./cmd/devserver

seed:
	go run ./cmd/seed

smoke:
	go run ./cmd/smoke

check:
	gofmt -s -w .
	go vet ./...
	cd frontend && npm run check

clean:
	go run ./cmd/build -clean

# Optional AWS serverless deployment targets (disabled by default to avoid AWS charges).
# To deploy to AWS, uncomment infra/main.tf, infra/outputs.tf, cmd/deploy/main.go,
# cmd/golive/main.go, and the targets below (see DEPLOY.md for step-by-step setup).
#
# preflight:
# 	go run ./cmd/preflight
#
# go-live:
# 	go run ./cmd/golive
#
# status:
# 	go run ./cmd/status
#
# teardown:
# 	go run ./cmd/teardown
#
# build-lambdas:
# 	go run ./cmd/build
#
# deploy:
# 	go run ./cmd/costguard
# 	go run ./cmd/deploy
#
# costguard:
# 	go run ./cmd/costguard
#
# telegram-hook:
# 	go run ./cmd/telegram_set_webhook
#
# plan:
# 	terraform -chdir=infra plan
#
# apply:
# 	terraform -chdir=infra apply -auto-approve
#
# destroy:
# 	terraform -chdir=infra destroy -auto-approve
#
# smoke-live:
# 	go run ./cmd/smoke -live
