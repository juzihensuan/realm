.PHONY: test test-unit test-integration test-coverage test-race clean build run help

help: ## Display this help message
	@echo "Backend Services - Available targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

test: ## Run all tests
	go test -v ./...

test-unit: ## Run unit tests only
	go test -v ./internal/services/...

test-integration: ## Run integration tests only
	go test -v ./tests/integration/...

test-coverage: ## Run tests with coverage report
	go test -coverprofile=coverage.txt -covermode=atomic ./...
	go tool cover -func=coverage.txt

test-coverage-html: ## Generate HTML coverage report
	go test -coverprofile=coverage.txt -covermode=atomic ./...
	go tool cover -html=coverage.txt -o coverage.html
	@echo "Coverage report generated: coverage.html"

test-race: ## Run tests with race detector
	go test -race ./...

test-verbose: ## Run tests with verbose output and coverage
	./run-tests.sh

build: ## Build the server binary
	go build -v -o bin/server ./cmd/server
	@echo "Binary built: bin/server"

run: ## Run the demo server
	go run cmd/server/main.go

run-binary: build ## Build and run the server binary
	./bin/server

clean: ## Clean build artifacts and test files
	rm -rf bin/
	rm -f coverage.txt coverage.html
	rm -f unit-coverage.txt integration-coverage.txt
	go clean

deps: ## Download dependencies
	go mod download
	go mod verify

fmt: ## Format Go code
	go fmt ./...

vet: ## Run go vet
	go vet ./...

lint: fmt vet ## Run formatting and vetting

check: lint test-race test-coverage ## Run all checks (lint, race, coverage)

install-tools: ## Install development tools
	go install golang.org/x/tools/cmd/goimports@latest

.DEFAULT_GOAL := help
