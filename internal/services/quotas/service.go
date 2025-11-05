package quotas

import (
    "context"
    "database/sql"
    "errors"
    "time"

    "github.com/example/backend/internal/repository"
)

var (
    ErrQuotaNotFound = errors.New("quota not found")
    ErrQuotaExceeded = errors.New("quota exceeded")
    ErrInvalidLimit  = errors.New("invalid limit")
)

type Service struct {
    repo *repository.Repository
}

func NewService(repo *repository.Repository) *Service {
    return &Service{repo: repo}
}

type QuotaInput struct {
    UserID   string
    Resource string
    Limit    int64
    ResetAt  time.Time
}

func (s *Service) CreateQuota(ctx context.Context, input *QuotaInput) (*repository.Quota, error) {
    if input.Limit <= 0 {
        return nil, ErrInvalidLimit
    }

    quota := &repository.Quota{
        UserID:   input.UserID,
        Resource: input.Resource,
        Limit:    input.Limit,
        Used:     0,
        ResetAt:  input.ResetAt,
    }

    if err := s.repo.CreateQuota(ctx, quota); err != nil {
        return nil, err
    }

    return quota, nil
}

func (s *Service) GetQuota(ctx context.Context, userID, resource string) (*repository.Quota, error) {
    quota, err := s.repo.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == sql.ErrNoRows {
            return nil, ErrQuotaNotFound
        }
        return nil, err
    }

    if time.Now().After(quota.ResetAt) {
        if err := s.resetQuota(ctx, quota); err != nil {
            return nil, err
        }
        quota, err = s.repo.GetQuota(ctx, userID, resource)
        if err != nil {
            return nil, err
        }
    }

    return quota, nil
}

func (s *Service) GetUserQuotas(ctx context.Context, userID string) ([]*repository.Quota, error) {
    quotas, err := s.repo.GetUserQuotas(ctx, userID)
    if err != nil {
        return nil, err
    }

    for _, quota := range quotas {
        if time.Now().After(quota.ResetAt) {
            if err := s.resetQuota(ctx, quota); err != nil {
                return nil, err
            }
        }
    }

    return quotas, nil
}

func (s *Service) CheckQuota(ctx context.Context, userID, resource string, amount int64) (bool, error) {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return true, nil
        }
        return false, err
    }

    return quota.Used+amount <= quota.Limit, nil
}

func (s *Service) ConsumeQuota(ctx context.Context, userID, resource string, amount int64) error {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return nil
        }
        return err
    }

    if quota.Used+amount > quota.Limit {
        return ErrQuotaExceeded
    }

    return s.repo.IncrementQuotaUsage(ctx, userID, resource, amount)
}

func (s *Service) ReleaseQuota(ctx context.Context, userID, resource string, amount int64) error {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return nil
        }
        return err
    }

    newUsed := quota.Used - amount
    if newUsed < 0 {
        newUsed = 0
    }

    return s.repo.UpdateQuotaUsage(ctx, userID, resource, newUsed)
}

func (s *Service) ResetQuota(ctx context.Context, userID, resource string) error {
    quota, err := s.repo.GetQuota(ctx, userID, resource)
    if err != nil {
        return err
    }

    return s.resetQuota(ctx, quota)
}

func (s *Service) resetQuota(ctx context.Context, quota *repository.Quota) error {
    nextReset := s.calculateNextReset(quota.ResetAt)
    return s.repo.ResetQuota(ctx, quota.UserID, quota.Resource, nextReset)
}

func (s *Service) calculateNextReset(lastReset time.Time) time.Time {
    now := time.Now()
    duration := 24 * time.Hour

    nextReset := lastReset
    for nextReset.Before(now) {
        nextReset = nextReset.Add(duration)
    }

    return nextReset
}

func (s *Service) GetRemainingQuota(ctx context.Context, userID, resource string) (int64, error) {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return -1, nil
        }
        return 0, err
    }

    remaining := quota.Limit - quota.Used
    if remaining < 0 {
        remaining = 0
    }

    return remaining, nil
}

func (s *Service) GetQuotaUsagePercentage(ctx context.Context, userID, resource string) (float64, error) {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return 0, nil
        }
        return 0, err
    }

    if quota.Limit == 0 {
        return 100.0, nil
    }

    percentage := (float64(quota.Used) / float64(quota.Limit)) * 100.0
    return percentage, nil
}

func (s *Service) IsQuotaExceeded(ctx context.Context, userID, resource string) (bool, error) {
    quota, err := s.GetQuota(ctx, userID, resource)
    if err != nil {
        if err == ErrQuotaNotFound {
            return false, nil
        }
        return false, err
    }

    return quota.Used >= quota.Limit, nil
}
