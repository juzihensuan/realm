#!/bin/bash

set -e

echo "========================================"
echo "Backend Services - Test Suite"
echo "========================================"
echo ""

echo "🧪 Running unit tests..."
go test -v ./internal/services/... -coverprofile=unit-coverage.txt -covermode=atomic

echo ""
echo "🔗 Running integration tests..."
go test -v ./tests/integration/... -coverprofile=integration-coverage.txt -covermode=atomic

echo ""
echo "🏃 Running all tests with race detection..."
go test -race ./...

echo ""
echo "📊 Generating overall coverage report..."
go test ./... -coverprofile=coverage.txt -covermode=atomic

echo ""
echo "========================================"
echo "📈 Coverage Summary"
echo "========================================"
go tool cover -func=coverage.txt | grep total

echo ""
echo "🎯 Per-Service Coverage:"
echo "----------------------------------------"
go test ./internal/services/auth -coverprofile=/dev/null -covermode=atomic 2>&1 | grep coverage
go test ./internal/services/rules -coverprofile=/dev/null -covermode=atomic 2>&1 | grep coverage
go test ./internal/services/quotas -coverprofile=/dev/null -covermode=atomic 2>&1 | grep coverage
go test ./tests/integration -coverprofile=/dev/null -covermode=atomic 2>&1 | grep coverage

echo ""
echo "========================================"
echo "✅ All tests passed!"
echo "========================================"
echo ""
echo "📄 Coverage reports generated:"
echo "  - coverage.txt (overall)"
echo "  - coverage.html (run: go tool cover -html=coverage.txt)"
echo ""
