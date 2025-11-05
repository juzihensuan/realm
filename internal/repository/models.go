package repository

import "time"

// Rule represents a business rule in the database
type Rule struct {
	ID          int64
	Name        string
	Description string
	Condition   string
	Action      string
	Priority    int
	Enabled     bool
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

// Quota represents a user quota in the database
type Quota struct {
	ID        int64
	UserID    string
	Resource  string
	Limit     int64
	Used      int64
	ResetAt   time.Time
	CreatedAt time.Time
	UpdatedAt time.Time
}

// Session represents a user session in the database
type Session struct {
	ID        int64
	UserID    string
	Token     string
	ExpiresAt time.Time
	CreatedAt time.Time
}
