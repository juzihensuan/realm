# Backend Services

A Go backend application with comprehensive test coverage for authentication, business rules, and quota management services.

## Features

- **Authentication Service**: User authentication and session management with Realm integration
- **Rules Service**: Business rules engine with conditional evaluation and action execution
- **Quotas Service**: Resource quota management with automatic reset capabilities
- **In-Memory SQLite**: Fast database operations for development and testing
- **Mock Realm Client**: Comprehensive mock implementation for testing

## Architecture

```
.
├── cmd/
│   └── server/          # Application entry point
├── internal/
│   ├── mocks/           # Mock implementations for testing
│   ├── repository/      # Database layer
│   └── services/        # Business logic
│       ├── auth/        # Authentication service
│       ├── rules/       # Rules engine
│       └── quotas/      # Quota management
├── pkg/
│   └── realm/           # Realm client interface
└── tests/
    └── integration/     # Integration tests
```

## Getting Started

### Prerequisites

- Go 1.21 or higher
- SQLite3

### Installation

```bash
go mod download
```

### Running Tests

Run all tests:
```bash
go test ./...
```

Run tests with coverage:
```bash
go test -coverprofile=coverage.txt -covermode=atomic ./...
```

Generate coverage report:
```bash
go tool cover -html=coverage.txt -o coverage.html
```

Run unit tests only:
```bash
go test ./internal/services/...
```

Run integration tests only:
```bash
go test ./tests/integration/...
```

Run tests with race detection:
```bash
go test -race ./...
```

### Running the Demo

```bash
go run cmd/server/main.go
```

## Test Coverage

The project maintains comprehensive test coverage:

- **Auth Service**: Unit tests covering login, session validation, logout, and role-based authorization
- **Rules Service**: Tests for rule creation, evaluation, and action execution
- **Quotas Service**: Tests for quota management, consumption tracking, and automatic resets
- **Integration Tests**: End-to-end scenarios combining multiple services

### Coverage Report

```bash
go test ./... -coverprofile=coverage.txt
go tool cover -func=coverage.txt
```

Current coverage levels:
- Auth Service: ~42%
- Rules Service: ~56%
- Quotas Service: ~50%
- Integration Tests: ~48%

## Services

### Authentication Service

Handles user authentication and session management:

```go
authService := auth.NewService(realmClient, repo)

// Login
token, err := authService.Login(ctx, email, password)

// Validate session
user, err := authService.ValidateSession(ctx, token)

// Check roles
hasAdmin := authService.HasRole(user, "admin")

// Logout
err := authService.Logout(ctx, token)
```

### Rules Service

Business rules engine with conditional evaluation:

```go
rulesService := rules.NewService(repo)

// Create rule
rule, err := rulesService.CreateRule(ctx, &rules.RuleInput{
    Name:        "rate-limit",
    Description: "Rate limiting rule",
    Condition:   "requests > 100",
    Action:      "reject:Too many requests",
    Priority:    10,
    Enabled:     true,
})

// Evaluate rule
matches, err := rulesService.EvaluateRule(ctx, rule, data)

// Execute action
err := rulesService.ExecuteAction(ctx, rule.Action, data)
```

### Quotas Service

Resource quota management:

```go
quotasService := quotas.NewService(repo)

// Create quota
quota, err := quotasService.CreateQuota(ctx, &quotas.QuotaInput{
    UserID:   userID,
    Resource: "api-calls",
    Limit:    1000,
    ResetAt:  time.Now().Add(24 * time.Hour),
})

// Consume quota
err := quotasService.ConsumeQuota(ctx, userID, "api-calls", 1)

// Check remaining quota
remaining, err := quotasService.GetRemainingQuota(ctx, userID, "api-calls")
```

## Testing Strategy

### Unit Tests

Each service has comprehensive unit tests using in-memory SQLite:
- Tests are isolated and run independently
- Mock Realm client for authentication testing
- Coverage of success and error paths
- Edge case handling

### Integration Tests

End-to-end scenarios testing service interactions:
- Full authentication flow
- Quota enforcement with authentication
- Rules evaluation with quotas
- Concurrent operations
- Multiple rules with priority ordering

### Mock Implementations

Thread-safe mock Realm client:
- Configurable behavior for testing
- State management for users, tokens, and sessions
- Custom function injection for specific test scenarios

## CI/CD

The project includes a GitHub Actions workflow that:
- Runs tests on multiple Go versions (1.21, 1.22, 1.23)
- Generates coverage reports
- Enforces coverage thresholds (>40%)
- Builds and verifies the server binary
- Uses race detection for concurrent code
- Uploads coverage artifacts

## Database Schema

### Rules Table
```sql
CREATE TABLE rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    condition TEXT NOT NULL,
    action TEXT NOT NULL,
    priority INTEGER DEFAULT 0,
    enabled BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Quotas Table
```sql
CREATE TABLE quotas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    resource TEXT NOT NULL,
    limit_value INTEGER NOT NULL,
    used INTEGER DEFAULT 0,
    reset_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, resource)
);
```

### Sessions Table
```sql
CREATE TABLE sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Contributing

1. Write tests for new features
2. Ensure all tests pass: `go test ./...`
3. Check coverage: `go test -coverprofile=coverage.txt ./...`
4. Run race detector: `go test -race ./...`
5. Follow Go conventions and existing code style

## License

MIT
