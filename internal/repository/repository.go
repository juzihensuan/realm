package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) InitSchema(ctx context.Context) error {
	schema := `
	CREATE TABLE IF NOT EXISTS rules (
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

	CREATE TABLE IF NOT EXISTS quotas (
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

	CREATE TABLE IF NOT EXISTS sessions (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id TEXT NOT NULL,
		token TEXT NOT NULL UNIQUE,
		expires_at DATETIME NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_quotas_user_id ON quotas(user_id);
	CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
	CREATE INDEX IF NOT EXISTS idx_rules_enabled ON rules(enabled);
	`

	_, err := r.db.ExecContext(ctx, schema)
	return err
}

func (r *Repository) CreateRule(ctx context.Context, rule *Rule) error {
	query := `
		INSERT INTO rules (name, description, condition, action, priority, enabled)
		VALUES (?, ?, ?, ?, ?, ?)
	`
	result, err := r.db.ExecContext(ctx, query, rule.Name, rule.Description, rule.Condition, rule.Action, rule.Priority, rule.Enabled)
	if err != nil {
		return err
	}
	id, err := result.LastInsertId()
	if err != nil {
		return err
	}
	rule.ID = id
	return nil
}

func (r *Repository) GetRuleByName(ctx context.Context, name string) (*Rule, error) {
	query := `
		SELECT id, name, description, condition, action, priority, enabled, created_at, updated_at
		FROM rules WHERE name = ?
	`
	rule := &Rule{}
	err := r.db.QueryRowContext(ctx, query, name).Scan(
		&rule.ID, &rule.Name, &rule.Description, &rule.Condition, &rule.Action,
		&rule.Priority, &rule.Enabled, &rule.CreatedAt, &rule.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return rule, nil
}

func (r *Repository) GetEnabledRules(ctx context.Context) ([]*Rule, error) {
	query := `
		SELECT id, name, description, condition, action, priority, enabled, created_at, updated_at
		FROM rules WHERE enabled = 1 ORDER BY priority DESC
	`
	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var rules []*Rule
	for rows.Next() {
		rule := &Rule{}
		err := rows.Scan(
			&rule.ID, &rule.Name, &rule.Description, &rule.Condition, &rule.Action,
			&rule.Priority, &rule.Enabled, &rule.CreatedAt, &rule.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		rules = append(rules, rule)
	}
	return rules, rows.Err()
}

func (r *Repository) UpdateRule(ctx context.Context, rule *Rule) error {
	query := `
		UPDATE rules 
		SET description = ?, condition = ?, action = ?, priority = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP
		WHERE name = ?
	`
	_, err := r.db.ExecContext(ctx, query, rule.Description, rule.Condition, rule.Action, rule.Priority, rule.Enabled, rule.Name)
	return err
}

func (r *Repository) DeleteRule(ctx context.Context, name string) error {
	query := `DELETE FROM rules WHERE name = ?`
	_, err := r.db.ExecContext(ctx, query, name)
	return err
}

func (r *Repository) CreateQuota(ctx context.Context, quota *Quota) error {
	query := `
		INSERT INTO quotas (user_id, resource, limit_value, used, reset_at)
		VALUES (?, ?, ?, ?, ?)
	`
	result, err := r.db.ExecContext(ctx, query, quota.UserID, quota.Resource, quota.Limit, quota.Used, quota.ResetAt)
	if err != nil {
		return err
	}
	id, err := result.LastInsertId()
	if err != nil {
		return err
	}
	quota.ID = id
	return nil
}

func (r *Repository) GetQuota(ctx context.Context, userID, resource string) (*Quota, error) {
	query := `
		SELECT id, user_id, resource, limit_value, used, reset_at, created_at, updated_at
		FROM quotas WHERE user_id = ? AND resource = ?
	`
	quota := &Quota{}
	err := r.db.QueryRowContext(ctx, query, userID, resource).Scan(
		&quota.ID, &quota.UserID, &quota.Resource, &quota.Limit, &quota.Used,
		&quota.ResetAt, &quota.CreatedAt, &quota.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return quota, nil
}

func (r *Repository) GetUserQuotas(ctx context.Context, userID string) ([]*Quota, error) {
	query := `
		SELECT id, user_id, resource, limit_value, used, reset_at, created_at, updated_at
		FROM quotas WHERE user_id = ?
	`
	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var quotas []*Quota
	for rows.Next() {
		quota := &Quota{}
		err := rows.Scan(
			&quota.ID, &quota.UserID, &quota.Resource, &quota.Limit, &quota.Used,
			&quota.ResetAt, &quota.CreatedAt, &quota.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		quotas = append(quotas, quota)
	}
	return quotas, rows.Err()
}

func (r *Repository) UpdateQuotaUsage(ctx context.Context, userID, resource string, used int64) error {
	query := `
		UPDATE quotas 
		SET used = ?, updated_at = CURRENT_TIMESTAMP
		WHERE user_id = ? AND resource = ?
	`
	result, err := r.db.ExecContext(ctx, query, used, userID, resource)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (r *Repository) IncrementQuotaUsage(ctx context.Context, userID, resource string, increment int64) error {
	query := `
		UPDATE quotas 
		SET used = used + ?, updated_at = CURRENT_TIMESTAMP
		WHERE user_id = ? AND resource = ?
	`
	result, err := r.db.ExecContext(ctx, query, increment, userID, resource)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (r *Repository) ResetQuota(ctx context.Context, userID, resource string, resetAt time.Time) error {
	query := `
		UPDATE quotas 
		SET used = 0, reset_at = ?, updated_at = CURRENT_TIMESTAMP
		WHERE user_id = ? AND resource = ?
	`
	_, err := r.db.ExecContext(ctx, query, resetAt, userID, resource)
	return err
}

func (r *Repository) CreateSession(ctx context.Context, session *Session) error {
	query := `
		INSERT INTO sessions (user_id, token, expires_at)
		VALUES (?, ?, ?)
	`
	result, err := r.db.ExecContext(ctx, query, session.UserID, session.Token, session.ExpiresAt)
	if err != nil {
		return err
	}
	id, err := result.LastInsertId()
	if err != nil {
		return err
	}
	session.ID = id
	return nil
}

func (r *Repository) GetSessionByToken(ctx context.Context, token string) (*Session, error) {
	query := `
		SELECT id, user_id, token, expires_at, created_at
		FROM sessions WHERE token = ?
	`
	session := &Session{}
	err := r.db.QueryRowContext(ctx, query, token).Scan(
		&session.ID, &session.UserID, &session.Token, &session.ExpiresAt, &session.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return session, nil
}

func (r *Repository) DeleteSession(ctx context.Context, token string) error {
	query := `DELETE FROM sessions WHERE token = ?`
	_, err := r.db.ExecContext(ctx, query, token)
	return err
}

func (r *Repository) DeleteExpiredSessions(ctx context.Context) error {
	query := `DELETE FROM sessions WHERE expires_at < ?`
	_, err := r.db.ExecContext(ctx, query, time.Now())
	return err
}

func (r *Repository) Close() error {
	return r.db.Close()
}

func OpenDatabase(driver, dsn string) (*sql.DB, error) {
	db, err := sql.Open(driver, dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}
	
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}
	
	return db, nil
}
