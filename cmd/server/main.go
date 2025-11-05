package main

import (
    "context"
    "fmt"
    "log"
    "time"

    _ "github.com/mattn/go-sqlite3"

    "github.com/example/backend/internal/mocks"
    "github.com/example/backend/internal/repository"
    "github.com/example/backend/internal/services/auth"
    "github.com/example/backend/internal/services/quotas"
    "github.com/example/backend/internal/services/rules"
    "github.com/example/backend/pkg/realm"
)

func main() {
    db, err := repository.OpenDatabase("sqlite3", ":memory:")
    if err != nil {
        log.Fatalf("Failed to open database: %v", err)
    }
    defer db.Close()

    repo := repository.NewRepository(db)
    if err := repo.InitSchema(context.Background()); err != nil {
        log.Fatalf("Failed to initialize schema: %v", err)
    }

    realmClient := mocks.NewRealmClient()
    
    user := &realm.User{
        ID:    "demo-user-1",
        Email: "demo@example.com",
        Roles: []string{"user", "admin"},
    }
    realmClient.AddUser(user, "demo-password")

    authService := auth.NewService(realmClient, repo)
    rulesService := rules.NewService(repo)
    quotasService := quotas.NewService(repo)

    ctx := context.Background()

    fmt.Println("=== Backend Services Demo ===")
    fmt.Println()

    fmt.Println("1. Authentication Service")
    token, err := authService.Login(ctx, "demo@example.com", "demo-password")
    if err != nil {
        log.Fatalf("Login failed: %v", err)
    }
    fmt.Printf("   ✓ User logged in with token: %s...\n", token[:20])

    validatedUser, err := authService.ValidateSession(ctx, token)
    if err != nil {
        log.Fatalf("Session validation failed: %v", err)
    }
    fmt.Printf("   ✓ Session validated for user: %s\n", validatedUser.Email)
    fmt.Println()

    fmt.Println("2. Rules Service")
    ruleInput := &rules.RuleInput{
        Name:        "demo-rule",
        Description: "Demo rule for testing",
        Condition:   "status == active",
        Action:      "log:User is active",
        Priority:    10,
        Enabled:     true,
    }
    
    rule, err := rulesService.CreateRule(ctx, ruleInput)
    if err != nil {
        log.Fatalf("Create rule failed: %v", err)
    }
    fmt.Printf("   ✓ Created rule: %s\n", rule.Name)

    data := map[string]interface{}{"status": "active"}
    matches, err := rulesService.EvaluateRule(ctx, rule, data)
    if err != nil {
        log.Fatalf("Evaluate rule failed: %v", err)
    }
    fmt.Printf("   ✓ Rule evaluation result: %v\n", matches)
    fmt.Println()

    fmt.Println("3. Quotas Service")
    quotaInput := &quotas.QuotaInput{
        UserID:   validatedUser.ID,
        Resource: "api-calls",
        Limit:    100,
        ResetAt:  time.Now().Add(24 * time.Hour),
    }

    quota, err := quotasService.CreateQuota(ctx, quotaInput)
    if err != nil {
        log.Fatalf("Create quota failed: %v", err)
    }
    fmt.Printf("   ✓ Created quota for resource '%s' with limit %d\n", quota.Resource, quota.Limit)

    if err := quotasService.ConsumeQuota(ctx, validatedUser.ID, "api-calls", 25); err != nil {
        log.Fatalf("Consume quota failed: %v", err)
    }
    fmt.Printf("   ✓ Consumed 25 units\n")

    remaining, err := quotasService.GetRemainingQuota(ctx, validatedUser.ID, "api-calls")
    if err != nil {
        log.Fatalf("Get remaining quota failed: %v", err)
    }
    fmt.Printf("   ✓ Remaining quota: %d\n", remaining)
    fmt.Println()

    fmt.Println("=== All services operational ===")
}
