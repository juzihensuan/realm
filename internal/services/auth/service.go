package auth

import (
	"context"
	"errors"
	"time"

	"github.com/example/backend/internal/repository"
	"github.com/example/backend/pkg/realm"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrInvalidToken       = errors.New("invalid token")
	ErrSessionExpired     = errors.New("session expired")
	ErrUnauthorized       = errors.New("unauthorized")
)

type Service struct {
	realmClient realm.Client
	repo        *repository.Repository
}

func NewService(realmClient realm.Client, repo *repository.Repository) *Service {
	return &Service{
		realmClient: realmClient,
		repo:        repo,
	}
}

func (s *Service) Login(ctx context.Context, email, password string) (string, error) {
	accessToken, err := s.realmClient.AuthenticateUser(ctx, email, password)
	if err != nil {
		return "", ErrInvalidCredentials
	}

	session := &repository.Session{
		UserID:    accessToken.UserID,
		Token:     accessToken.Token,
		ExpiresAt: accessToken.ExpiresAt,
	}

	if err := s.repo.CreateSession(ctx, session); err != nil {
		return "", err
	}

	return accessToken.Token, nil
}

func (s *Service) ValidateSession(ctx context.Context, token string) (*realm.User, error) {
	session, err := s.repo.GetSessionByToken(ctx, token)
	if err != nil {
		return nil, ErrInvalidToken
	}

	if time.Now().After(session.ExpiresAt) {
		return nil, ErrSessionExpired
	}

	user, err := s.realmClient.ValidateToken(ctx, token)
	if err != nil {
		return nil, ErrInvalidToken
	}

	return user, nil
}

func (s *Service) Logout(ctx context.Context, token string) error {
	if err := s.repo.DeleteSession(ctx, token); err != nil {
		return err
	}

	if err := s.realmClient.RevokeToken(ctx, token); err != nil {
		return err
	}

	return nil
}

func (s *Service) RefreshSession(ctx context.Context, oldToken string) (string, error) {
	session, err := s.repo.GetSessionByToken(ctx, oldToken)
	if err != nil {
		return "", ErrInvalidToken
	}

	newAccessToken, err := s.realmClient.RefreshToken(ctx, oldToken)
	if err != nil {
		return "", err
	}

	if err := s.repo.DeleteSession(ctx, oldToken); err != nil {
		return "", err
	}

	newSession := &repository.Session{
		UserID:    session.UserID,
		Token:     newAccessToken.Token,
		ExpiresAt: newAccessToken.ExpiresAt,
	}

	if err := s.repo.CreateSession(ctx, newSession); err != nil {
		return "", err
	}

	return newAccessToken.Token, nil
}

func (s *Service) HasRole(user *realm.User, role string) bool {
	for _, r := range user.Roles {
		if r == role {
			return true
		}
	}
	return false
}

func (s *Service) RequireRole(user *realm.User, role string) error {
	if !s.HasRole(user, role) {
		return ErrUnauthorized
	}
	return nil
}
