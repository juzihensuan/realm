package auth

import (
	"context"
	"database/sql"
	"testing"
	"time"

	_ "github.com/mattn/go-sqlite3"

	"github.com/example/backend/internal/mocks"
	"github.com/example/backend/internal/repository"
	"github.com/example/backend/pkg/realm"
)

func setupTestService(t *testing.T) (*Service, *mocks.RealmClient, *repository.Repository, func()) {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatalf("failed to open database: %v", err)
	}

	repo := repository.NewRepository(db)
	if err := repo.InitSchema(context.Background()); err != nil {
		t.Fatalf("failed to init schema: %v", err)
	}

	realmClient := mocks.NewRealmClient()
	service := NewService(realmClient, repo)

	cleanup := func() {
		db.Close()
	}

	return service, realmClient, repo, cleanup
}

func TestLogin(t *testing.T) {
	service, realmClient, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}
	realmClient.AddUser(user, "password123")

	token, err := service.Login(ctx, "test@example.com", "password123")
	if err != nil {
		t.Fatalf("Login failed: %v", err)
	}

	if token == "" {
		t.Error("Expected non-empty token")
	}
}

func TestLoginInvalidCredentials(t *testing.T) {
	service, _, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	_, err := service.Login(ctx, "test@example.com", "wrongpassword")
	if err != ErrInvalidCredentials {
		t.Errorf("Expected ErrInvalidCredentials, got %v", err)
	}
}

func TestValidateSession(t *testing.T) {
	service, realmClient, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}
	realmClient.AddUser(user, "password123")

	token, err := service.Login(ctx, "test@example.com", "password123")
	if err != nil {
		t.Fatalf("Login failed: %v", err)
	}

	validatedUser, err := service.ValidateSession(ctx, token)
	if err != nil {
		t.Fatalf("ValidateSession failed: %v", err)
	}

	if validatedUser.ID != user.ID {
		t.Errorf("Expected user ID %s, got %s", user.ID, validatedUser.ID)
	}
}

func TestValidateSessionInvalidToken(t *testing.T) {
	service, _, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	_, err := service.ValidateSession(ctx, "invalid-token")
	if err != ErrInvalidToken {
		t.Errorf("Expected ErrInvalidToken, got %v", err)
	}
}

func TestValidateSessionExpired(t *testing.T) {
	service, realmClient, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}
	realmClient.AddUser(user, "password123")

	expiredSession := &repository.Session{
		UserID:    user.ID,
		Token:     "expired-token",
		ExpiresAt: time.Now().Add(-1 * time.Hour),
	}
	if err := repo.CreateSession(ctx, expiredSession); err != nil {
		t.Fatalf("Failed to create session: %v", err)
	}

	_, err := service.ValidateSession(ctx, "expired-token")
	if err != ErrSessionExpired {
		t.Errorf("Expected ErrSessionExpired, got %v", err)
	}
}

func TestLogout(t *testing.T) {
	service, realmClient, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}
	realmClient.AddUser(user, "password123")

	token, err := service.Login(ctx, "test@example.com", "password123")
	if err != nil {
		t.Fatalf("Login failed: %v", err)
	}

	if err := service.Logout(ctx, token); err != nil {
		t.Fatalf("Logout failed: %v", err)
	}

	_, err = repo.GetSessionByToken(ctx, token)
	if err != sql.ErrNoRows {
		t.Errorf("Expected session to be deleted, got error: %v", err)
	}
}

func TestRefreshSession(t *testing.T) {
	service, realmClient, repo, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}
	realmClient.AddUser(user, "password123")

	oldToken, err := service.Login(ctx, "test@example.com", "password123")
	if err != nil {
		t.Fatalf("Login failed: %v", err)
	}

	newToken, err := service.RefreshSession(ctx, oldToken)
	if err != nil {
		t.Fatalf("RefreshSession failed: %v", err)
	}

	if newToken == oldToken {
		t.Error("Expected new token to be different from old token")
	}

	_, err = repo.GetSessionByToken(ctx, oldToken)
	if err != sql.ErrNoRows {
		t.Errorf("Expected old session to be deleted")
	}

	_, err = repo.GetSessionByToken(ctx, newToken)
	if err != nil {
		t.Errorf("Expected new session to exist, got error: %v", err)
	}
}

func TestHasRole(t *testing.T) {
	service, _, _, cleanup := setupTestService(t)
	defer cleanup()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user", "admin"},
	}

	if !service.HasRole(user, "admin") {
		t.Error("Expected user to have admin role")
	}

	if service.HasRole(user, "superadmin") {
		t.Error("Expected user to not have superadmin role")
	}
}

func TestRequireRole(t *testing.T) {
	service, _, _, cleanup := setupTestService(t)
	defer cleanup()

	user := &realm.User{
		ID:    "user-1",
		Email: "test@example.com",
		Roles: []string{"user"},
	}

	if err := service.RequireRole(user, "user"); err != nil {
		t.Errorf("Expected no error, got %v", err)
	}

	if err := service.RequireRole(user, "admin"); err != ErrUnauthorized {
		t.Errorf("Expected ErrUnauthorized, got %v", err)
	}
}
