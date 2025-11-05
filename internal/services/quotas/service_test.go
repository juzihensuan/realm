package quotas

import (
	"context"
	"database/sql"
	"testing"
	"time"

	_ "github.com/mattn/go-sqlite3"

	"github.com/example/backend/internal/repository"
)

func setupTestService(t *testing.T) (*Service, *repository.Repository, func()) {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatalf("failed to open database: %v", err)
	}

	repo := repository.NewRepository(db)
	if err := repo.InitSchema(context.Background()); err != nil {
		t.Fatalf("failed to init schema: %v", err)
	}

	service := NewService(repo)

	cleanup := func() {
		db.Close()
	}

	return service, repo, cleanup
}

func TestCreateQuota(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	quota, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	if quota.UserID != input.UserID {
		t.Errorf("Expected UserID %s, got %s", input.UserID, quota.UserID)
	}

	if quota.Limit != input.Limit {
		t.Errorf("Expected Limit %d, got %d", input.Limit, quota.Limit)
	}

	if quota.Used != 0 {
		t.Errorf("Expected Used to be 0, got %d", quota.Used)
	}
}

func TestCreateQuotaInvalidLimit(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    0,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != ErrInvalidLimit {
		t.Errorf("Expected ErrInvalidLimit, got %v", err)
	}
}

func TestGetQuota(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	created, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	retrieved, err := service.GetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuota failed: %v", err)
	}

	if retrieved.ID != created.ID {
		t.Errorf("Expected ID %d, got %d", created.ID, retrieved.ID)
	}
}

func TestGetQuotaNotFound(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	_, err := service.GetQuota(ctx, "user-1", "nonexistent")
	if err != ErrQuotaNotFound {
		t.Errorf("Expected ErrQuotaNotFound, got %v", err)
	}
}

func TestGetUserQuotas(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	resources := []string{"api-calls", "storage", "bandwidth"}
	for _, resource := range resources {
		input := &QuotaInput{
			UserID:   "user-1",
			Resource: resource,
			Limit:    1000,
			ResetAt:  time.Now().Add(24 * time.Hour),
		}

		_, err := service.CreateQuota(ctx, input)
		if err != nil {
			t.Fatalf("CreateQuota failed: %v", err)
		}
	}

	quotas, err := service.GetUserQuotas(ctx, "user-1")
	if err != nil {
		t.Fatalf("GetUserQuotas failed: %v", err)
	}

	if len(quotas) != 3 {
		t.Errorf("Expected 3 quotas, got %d", len(quotas))
	}
}

func TestCheckQuota(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	ok, err := service.CheckQuota(ctx, "user-1", "api-calls", 500)
	if err != nil {
		t.Fatalf("CheckQuota failed: %v", err)
	}

	if !ok {
		t.Error("Expected quota check to pass")
	}

	ok, err = service.CheckQuota(ctx, "user-1", "api-calls", 1500)
	if err != nil {
		t.Fatalf("CheckQuota failed: %v", err)
	}

	if ok {
		t.Error("Expected quota check to fail")
	}
}

func TestConsumeQuota(t *testing.T) {
	service, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 100)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	quota, err := repo.GetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuota failed: %v", err)
	}

	if quota.Used != 100 {
		t.Errorf("Expected Used to be 100, got %d", quota.Used)
	}
}

func TestConsumeQuotaExceeded(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 1500)
	if err != ErrQuotaExceeded {
		t.Errorf("Expected ErrQuotaExceeded, got %v", err)
	}
}

func TestReleaseQuota(t *testing.T) {
	service, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 500)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	err = service.ReleaseQuota(ctx, "user-1", "api-calls", 200)
	if err != nil {
		t.Fatalf("ReleaseQuota failed: %v", err)
	}

	quota, err := repo.GetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuota failed: %v", err)
	}

	if quota.Used != 300 {
		t.Errorf("Expected Used to be 300, got %d", quota.Used)
	}
}

func TestResetQuota(t *testing.T) {
	service, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 500)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	err = service.ResetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("ResetQuota failed: %v", err)
	}

	quota, err := repo.GetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuota failed: %v", err)
	}

	if quota.Used != 0 {
		t.Errorf("Expected Used to be 0 after reset, got %d", quota.Used)
	}
}

func TestGetRemainingQuota(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 300)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	remaining, err := service.GetRemainingQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetRemainingQuota failed: %v", err)
	}

	if remaining != 700 {
		t.Errorf("Expected remaining quota to be 700, got %d", remaining)
	}
}

func TestGetQuotaUsagePercentage(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 250)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	percentage, err := service.GetQuotaUsagePercentage(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuotaUsagePercentage failed: %v", err)
	}

	if percentage != 25.0 {
		t.Errorf("Expected percentage to be 25.0, got %f", percentage)
	}
}

func TestIsQuotaExceeded(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(24 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	exceeded, err := service.IsQuotaExceeded(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("IsQuotaExceeded failed: %v", err)
	}

	if exceeded {
		t.Error("Expected quota to not be exceeded")
	}

	err = service.ConsumeQuota(ctx, "user-1", "api-calls", 1000)
	if err != nil {
		t.Fatalf("ConsumeQuota failed: %v", err)
	}

	exceeded, err = service.IsQuotaExceeded(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("IsQuotaExceeded failed: %v", err)
	}

	if !exceeded {
		t.Error("Expected quota to be exceeded")
	}
}

func TestAutoResetOnExpiry(t *testing.T) {
	service, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &QuotaInput{
		UserID:   "user-1",
		Resource: "api-calls",
		Limit:    1000,
		ResetAt:  time.Now().Add(-1 * time.Hour),
	}

	_, err := service.CreateQuota(ctx, input)
	if err != nil {
		t.Fatalf("CreateQuota failed: %v", err)
	}

	err = repo.UpdateQuotaUsage(ctx, "user-1", "api-calls", 500)
	if err != nil {
		t.Fatalf("UpdateQuotaUsage failed: %v", err)
	}

	quota, err := service.GetQuota(ctx, "user-1", "api-calls")
	if err != nil {
		t.Fatalf("GetQuota failed: %v", err)
	}

	if quota.Used != 0 {
		t.Errorf("Expected quota to be auto-reset to 0, got %d", quota.Used)
	}

	if !quota.ResetAt.After(time.Now()) {
		t.Error("Expected ResetAt to be in the future after auto-reset")
	}
}
