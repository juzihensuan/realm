package mocks

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/example/backend/pkg/realm"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrInvalidToken       = errors.New("invalid token")
	ErrUserNotFound       = errors.New("user not found")
	ErrTokenExpired       = errors.New("token expired")
)

// RealmClient is a mock implementation of realm.Client for testing
type RealmClient struct {
	mu                      sync.RWMutex
	users                   map[string]*realm.User
	passwords               map[string]string
	tokens                  map[string]*realm.AccessToken
	authenticateUserFunc    func(ctx context.Context, email, password string) (*realm.AccessToken, error)
	validateTokenFunc       func(ctx context.Context, token string) (*realm.User, error)
	getUserByIDFunc         func(ctx context.Context, userID string) (*realm.User, error)
	refreshTokenFunc        func(ctx context.Context, token string) (*realm.AccessToken, error)
	revokeTokenFunc         func(ctx context.Context, token string) error
}

// NewRealmClient creates a new mock Realm client
func NewRealmClient() *RealmClient {
	return &RealmClient{
		users:     make(map[string]*realm.User),
		passwords: make(map[string]string),
		tokens:    make(map[string]*realm.AccessToken),
	}
}

// AddUser adds a user to the mock client
func (m *RealmClient) AddUser(user *realm.User, password string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.users[user.ID] = user
	m.passwords[user.Email] = password
}

// AddToken adds a token to the mock client
func (m *RealmClient) AddToken(token string, accessToken *realm.AccessToken) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.tokens[token] = accessToken
}

// SetAuthenticateUserFunc sets a custom function for AuthenticateUser
func (m *RealmClient) SetAuthenticateUserFunc(fn func(ctx context.Context, email, password string) (*realm.AccessToken, error)) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.authenticateUserFunc = fn
}

// SetValidateTokenFunc sets a custom function for ValidateToken
func (m *RealmClient) SetValidateTokenFunc(fn func(ctx context.Context, token string) (*realm.User, error)) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.validateTokenFunc = fn
}

// AuthenticateUser authenticates a user with email and password
func (m *RealmClient) AuthenticateUser(ctx context.Context, email, password string) (*realm.AccessToken, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	
	if m.authenticateUserFunc != nil {
		return m.authenticateUserFunc(ctx, email, password)
	}
	
	storedPassword, exists := m.passwords[email]
	if !exists || storedPassword != password {
		return nil, ErrInvalidCredentials
	}
	
	var user *realm.User
	for _, u := range m.users {
		if u.Email == email {
			user = u
			break
		}
	}
	
	if user == nil {
		return nil, ErrUserNotFound
	}
	
	token := &realm.AccessToken{
		Token:     "mock-token-" + user.ID,
		ExpiresAt: time.Now().Add(24 * time.Hour),
		UserID:    user.ID,
	}
	
	m.tokens[token.Token] = token
	return token, nil
}

// ValidateToken validates an access token and returns the associated user
func (m *RealmClient) ValidateToken(ctx context.Context, token string) (*realm.User, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	
	if m.validateTokenFunc != nil {
		return m.validateTokenFunc(ctx, token)
	}
	
	accessToken, exists := m.tokens[token]
	if !exists {
		return nil, ErrInvalidToken
	}
	
	if time.Now().After(accessToken.ExpiresAt) {
		return nil, ErrTokenExpired
	}
	
	user, exists := m.users[accessToken.UserID]
	if !exists {
		return nil, ErrUserNotFound
	}
	
	return user, nil
}

// GetUserByID retrieves a user by their ID
func (m *RealmClient) GetUserByID(ctx context.Context, userID string) (*realm.User, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	
	if m.getUserByIDFunc != nil {
		return m.getUserByIDFunc(ctx, userID)
	}
	
	user, exists := m.users[userID]
	if !exists {
		return nil, ErrUserNotFound
	}
	
	return user, nil
}

// RefreshToken refreshes an access token
func (m *RealmClient) RefreshToken(ctx context.Context, token string) (*realm.AccessToken, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	
	if m.refreshTokenFunc != nil {
		return m.refreshTokenFunc(ctx, token)
	}
	
	oldToken, exists := m.tokens[token]
	if !exists {
		return nil, ErrInvalidToken
	}
	
	newToken := &realm.AccessToken{
		Token:     "refreshed-" + oldToken.Token,
		ExpiresAt: time.Now().Add(24 * time.Hour),
		UserID:    oldToken.UserID,
	}
	
	delete(m.tokens, token)
	m.tokens[newToken.Token] = newToken
	
	return newToken, nil
}

// RevokeToken revokes an access token
func (m *RealmClient) RevokeToken(ctx context.Context, token string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	
	if m.revokeTokenFunc != nil {
		return m.revokeTokenFunc(ctx, token)
	}
	
	if _, exists := m.tokens[token]; !exists {
		return ErrInvalidToken
	}
	
	delete(m.tokens, token)
	return nil
}
