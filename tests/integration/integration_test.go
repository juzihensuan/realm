package integration

import (
    "context"
    "database/sql"
    "testing"
    "time"

    _ "github.com/mattn/go-sqlite3"

    "github.com/example/backend/internal/mocks"
    "github.com/example/backend/internal/repository"
    "github.com/example/backend/internal/services/auth"
    "github.com/example/backend/internal/services/quotas"
    "github.com/example/backend/internal/services/rules"
    "github.com/example/backend/pkg/realm"
)

type TestSuite struct {
    db          *sql.DB
    repo        *repository.Repository
    realmClient *mocks.RealmClient
    authService *auth.Service
    rulesService *rules.Service
    quotasService *quotas.Service
}

func setupTestSuite(t *testing.T) (*TestSuite, func()) {
    db, err := sql.Open("sqlite3", "file::memory:?mode=memory&cache=shared")
    if err != nil {
        t.Fatalf("failed to open database: %v", err)
    }

    db.SetMaxOpenConns(1)

    repo := repository.NewRepository(db)
    if err := repo.InitSchema(context.Background()); err != nil {
        t.Fatalf("failed to init schema: %v", err)
    }

    realmClient := mocks.NewRealmClient()
    authService := auth.NewService(realmClient, repo)
    rulesService := rules.NewService(repo)
    quotasService := quotas.NewService(repo)

    suite := &TestSuite{
        db:            db,
        repo:          repo,
        realmClient:   realmClient,
        authService:   authService,
        rulesService:  rulesService,
        quotasService: quotasService,
    }

    cleanup := func() {
        db.Close()
    }

    return suite, cleanup
}

func TestFullUserAuthenticationFlow(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    user := &realm.User{
        ID:    "user-123",
        Email: "integration@example.com",
        Roles: []string{"user", "premium"},
    }
    suite.realmClient.AddUser(user, "secure-password")

    token, err := suite.authService.Login(ctx, "integration@example.com", "secure-password")
    if err != nil {
        t.Fatalf("Login failed: %v", err)
    }

    validatedUser, err := suite.authService.ValidateSession(ctx, token)
    if err != nil {
        t.Fatalf("ValidateSession failed: %v", err)
    }

    if validatedUser.ID != user.ID {
        t.Errorf("Expected user ID %s, got %s", user.ID, validatedUser.ID)
    }

    if !suite.authService.HasRole(validatedUser, "premium") {
        t.Error("Expected user to have premium role")
    }

    if err := suite.authService.Logout(ctx, token); err != nil {
        t.Fatalf("Logout failed: %v", err)
    }

    _, err = suite.authService.ValidateSession(ctx, token)
    if err != auth.ErrInvalidToken {
        t.Errorf("Expected ErrInvalidToken after logout, got %v", err)
    }
}

func TestQuotaEnforcementWithAuth(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    user := &realm.User{
        ID:    "user-456",
        Email: "quota-test@example.com",
        Roles: []string{"user"},
    }
    suite.realmClient.AddUser(user, "password")

    token, err := suite.authService.Login(ctx, "quota-test@example.com", "password")
    if err != nil {
        t.Fatalf("Login failed: %v", err)
    }

    validatedUser, err := suite.authService.ValidateSession(ctx, token)
    if err != nil {
        t.Fatalf("ValidateSession failed: %v", err)
    }

    quotaInput := &quotas.QuotaInput{
        UserID:   validatedUser.ID,
        Resource: "api-requests",
        Limit:    100,
        ResetAt:  time.Now().Add(24 * time.Hour),
    }

    _, err = suite.quotasService.CreateQuota(ctx, quotaInput)
    if err != nil {
        t.Fatalf("CreateQuota failed: %v", err)
    }

    for i := 0; i < 50; i++ {
        err = suite.quotasService.ConsumeQuota(ctx, validatedUser.ID, "api-requests", 1)
        if err != nil {
            t.Fatalf("ConsumeQuota failed at iteration %d: %v", i, err)
        }
    }

    remaining, err := suite.quotasService.GetRemainingQuota(ctx, validatedUser.ID, "api-requests")
    if err != nil {
        t.Fatalf("GetRemainingQuota failed: %v", err)
    }

    if remaining != 50 {
        t.Errorf("Expected remaining quota to be 50, got %d", remaining)
    }

    err = suite.quotasService.ConsumeQuota(ctx, validatedUser.ID, "api-requests", 51)
    if err != quotas.ErrQuotaExceeded {
        t.Errorf("Expected ErrQuotaExceeded, got %v", err)
    }
}

func TestRulesEvaluationWithQuotas(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    user := &realm.User{
        ID:    "user-789",
        Email: "rules-test@example.com",
        Roles: []string{"user", "premium"},
    }
    suite.realmClient.AddUser(user, "password")

    token, err := suite.authService.Login(ctx, "rules-test@example.com", "password")
    if err != nil {
        t.Fatalf("Login failed: %v", err)
    }

    validatedUser, err := suite.authService.ValidateSession(ctx, token)
    if err != nil {
        t.Fatalf("ValidateSession failed: %v", err)
    }

    quotaInput := &quotas.QuotaInput{
        UserID:   validatedUser.ID,
        Resource: "storage",
        Limit:    1000,
        ResetAt:  time.Now().Add(24 * time.Hour),
    }

    _, err = suite.quotasService.CreateQuota(ctx, quotaInput)
    if err != nil {
        t.Fatalf("CreateQuota failed: %v", err)
    }

    err = suite.quotasService.ConsumeQuota(ctx, validatedUser.ID, "storage", 950)
    if err != nil {
        t.Fatalf("ConsumeQuota failed: %v", err)
    }

    ruleInput := &rules.RuleInput{
        Name:        "storage-warning",
        Description: "Warn when storage is high",
        Condition:   "usage > 90",
        Action:      "log:Storage usage is high",
        Priority:    10,
        Enabled:     true,
    }

    rule, err := suite.rulesService.CreateRule(ctx, ruleInput)
    if err != nil {
        t.Fatalf("CreateRule failed: %v", err)
    }

    percentage, err := suite.quotasService.GetQuotaUsagePercentage(ctx, validatedUser.ID, "storage")
    if err != nil {
        t.Fatalf("GetQuotaUsagePercentage failed: %v", err)
    }

    data := map[string]interface{}{
        "usage": percentage,
    }

    shouldTrigger, err := suite.rulesService.EvaluateRule(ctx, rule, data)
    if err != nil {
        t.Fatalf("EvaluateRule failed: %v", err)
    }

    if !shouldTrigger {
        t.Error("Expected rule to trigger for high storage usage")
    }

    if err := suite.rulesService.ExecuteAction(ctx, rule.Action, data); err != nil {
        t.Fatalf("ExecuteAction failed: %v", err)
    }
}

func TestCompleteWorkflow(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    adminUser := &realm.User{
        ID:    "admin-001",
        Email: "admin@example.com",
        Roles: []string{"user", "admin"},
    }
    suite.realmClient.AddUser(adminUser, "admin-password")

    regularUser := &realm.User{
        ID:    "user-001",
        Email: "user@example.com",
        Roles: []string{"user"},
    }
    suite.realmClient.AddUser(regularUser, "user-password")

    adminToken, err := suite.authService.Login(ctx, "admin@example.com", "admin-password")
    if err != nil {
        t.Fatalf("Admin login failed: %v", err)
    }

    validatedAdmin, err := suite.authService.ValidateSession(ctx, adminToken)
    if err != nil {
        t.Fatalf("Admin session validation failed: %v", err)
    }

    if err := suite.authService.RequireRole(validatedAdmin, "admin"); err != nil {
        t.Fatalf("Admin role check failed: %v", err)
    }

    ruleInput := &rules.RuleInput{
        Name:        "request-limit",
        Description: "Limit requests for non-premium users",
        Condition:   "request_count > 100",
        Action:      "reject:Request limit exceeded",
        Priority:    20,
        Enabled:     true,
    }

    _, err = suite.rulesService.CreateRule(ctx, ruleInput)
    if err != nil {
        t.Fatalf("CreateRule failed: %v", err)
    }

    userToken, err := suite.authService.Login(ctx, "user@example.com", "user-password")
    if err != nil {
        t.Fatalf("User login failed: %v", err)
    }

    validatedUser, err := suite.authService.ValidateSession(ctx, userToken)
    if err != nil {
        t.Fatalf("User session validation failed: %v", err)
    }

    quotaInput := &quotas.QuotaInput{
        UserID:   validatedUser.ID,
        Resource: "requests",
        Limit:    100,
        ResetAt:  time.Now().Add(24 * time.Hour),
    }

    _, err = suite.quotasService.CreateQuota(ctx, quotaInput)
    if err != nil {
        t.Fatalf("CreateQuota failed: %v", err)
    }

    for i := 0; i < 100; i++ {
        err = suite.quotasService.ConsumeQuota(ctx, validatedUser.ID, "requests", 1)
        if err != nil {
            t.Fatalf("ConsumeQuota failed: %v", err)
        }
    }

    exceeded, err := suite.quotasService.IsQuotaExceeded(ctx, validatedUser.ID, "requests")
    if err != nil {
        t.Fatalf("IsQuotaExceeded failed: %v", err)
    }

    if !exceeded {
        t.Error("Expected quota to be exceeded")
    }

    err = suite.quotasService.ConsumeQuota(ctx, validatedUser.ID, "requests", 1)
    if err != quotas.ErrQuotaExceeded {
        t.Errorf("Expected ErrQuotaExceeded, got %v", err)
    }
}

func TestConcurrentQuotaOperations(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    user := &realm.User{
        ID:    "user-concurrent",
        Email: "concurrent@example.com",
        Roles: []string{"user"},
    }
    suite.realmClient.AddUser(user, "password")

    quotaInput := &quotas.QuotaInput{
        UserID:   user.ID,
        Resource: "concurrent-test",
        Limit:    1000,
        ResetAt:  time.Now().Add(24 * time.Hour),
    }

    _, err := suite.quotasService.CreateQuota(ctx, quotaInput)
    if err != nil {
        t.Fatalf("CreateQuota failed: %v", err)
    }

    done := make(chan bool, 10)
    errors := make(chan error, 100)

    for i := 0; i < 10; i++ {
        go func() {
            localCtx := context.Background()
            for j := 0; j < 10; j++ {
                if err := suite.quotasService.ConsumeQuota(localCtx, user.ID, "concurrent-test", 1); err != nil {
                    errors <- err
                    done <- false
                    return
                }
            }
            done <- true
        }()
    }

    successCount := 0
    for i := 0; i < 10; i++ {
        select {
        case err := <-errors:
            t.Fatalf("Concurrent operation failed: %v", err)
        case success := <-done:
            if success {
                successCount++
            }
        }
    }

    if successCount != 10 {
        t.Errorf("Expected 10 successful goroutines, got %d", successCount)
    }

    quota, err := suite.quotasService.GetQuota(ctx, user.ID, "concurrent-test")
    if err != nil {
        t.Fatalf("GetQuota failed: %v", err)
    }

    if quota.Used != 100 {
        t.Errorf("Expected quota used to be 100, got %d", quota.Used)
    }
}

func TestMultipleRulesEvaluation(t *testing.T) {
    suite, cleanup := setupTestSuite(t)
    defer cleanup()

    ctx := context.Background()

    ruleInputs := []rules.RuleInput{
        {
            Name:        "low-priority",
            Description: "Low priority rule",
            Condition:   "priority == low",
            Action:      "log:Low priority",
            Priority:    5,
            Enabled:     true,
        },
        {
            Name:        "high-priority",
            Description: "High priority rule",
            Condition:   "priority == high",
            Action:      "log:High priority",
            Priority:    20,
            Enabled:     true,
        },
        {
            Name:        "medium-priority",
            Description: "Medium priority rule",
            Condition:   "priority == medium",
            Action:      "log:Medium priority",
            Priority:    10,
            Enabled:     true,
        },
    }

    for _, input := range ruleInputs {
        _, err := suite.rulesService.CreateRule(ctx, &input)
        if err != nil {
            t.Fatalf("CreateRule failed: %v", err)
        }
    }

    enabledRules, err := suite.rulesService.GetEnabledRules(ctx)
    if err != nil {
        t.Fatalf("GetEnabledRules failed: %v", err)
    }

    if len(enabledRules) != 3 {
        t.Errorf("Expected 3 enabled rules, got %d", len(enabledRules))
    }

    if enabledRules[0].Name != "high-priority" {
        t.Errorf("Expected first rule to be high-priority, got %s", enabledRules[0].Name)
    }

    if enabledRules[1].Name != "medium-priority" {
        t.Errorf("Expected second rule to be medium-priority, got %s", enabledRules[1].Name)
    }

    if enabledRules[2].Name != "low-priority" {
        t.Errorf("Expected third rule to be low-priority, got %s", enabledRules[2].Name)
    }
}
