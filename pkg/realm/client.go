package realm

import (
	"context"
	"time"
)

// User represents a Realm user
type User struct {
	ID       string
	Email    string
	Roles    []string
	Metadata map[string]interface{}
}

// AccessToken represents a Realm access token
type AccessToken struct {
	Token     string
	ExpiresAt time.Time
	UserID    string
}

// Client defines the interface for Realm interactions
type Client interface {
	// AuthenticateUser authenticates a user with email and password
	AuthenticateUser(ctx context.Context, email, password string) (*AccessToken, error)
	
	// ValidateToken validates an access token and returns the associated user
	ValidateToken(ctx context.Context, token string) (*User, error)
	
	// GetUserByID retrieves a user by their ID
	GetUserByID(ctx context.Context, userID string) (*User, error)
	
	// RefreshToken refreshes an access token
	RefreshToken(ctx context.Context, token string) (*AccessToken, error)
	
	// RevokeToken revokes an access token
	RevokeToken(ctx context.Context, token string) error
}
