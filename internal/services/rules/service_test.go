package rules

import (
	"context"
	"database/sql"
	"testing"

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

func TestCreateRule(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "log:User is active",
		Priority:    10,
		Enabled:     true,
	}

	rule, err := service.CreateRule(ctx, input)
	if err != nil {
		t.Fatalf("CreateRule failed: %v", err)
	}

	if rule.Name != input.Name {
		t.Errorf("Expected name %s, got %s", input.Name, rule.Name)
	}

	if rule.Priority != input.Priority {
		t.Errorf("Expected priority %d, got %d", input.Priority, rule.Priority)
	}
}

func TestCreateRuleInvalidCondition(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "invalid condition",
		Action:      "log:Test",
		Priority:    10,
		Enabled:     true,
	}

	_, err := service.CreateRule(ctx, input)
	if err != ErrInvalidCondition {
		t.Errorf("Expected ErrInvalidCondition, got %v", err)
	}
}

func TestCreateRuleInvalidAction(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "invalid-action",
		Priority:    10,
		Enabled:     true,
	}

	_, err := service.CreateRule(ctx, input)
	if err != ErrInvalidAction {
		t.Errorf("Expected ErrInvalidAction, got %v", err)
	}
}

func TestCreateRuleDuplicate(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "log:User is active",
		Priority:    10,
		Enabled:     true,
	}

	_, err := service.CreateRule(ctx, input)
	if err != nil {
		t.Fatalf("First CreateRule failed: %v", err)
	}

	_, err = service.CreateRule(ctx, input)
	if err != ErrRuleExists {
		t.Errorf("Expected ErrRuleExists, got %v", err)
	}
}

func TestGetRule(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "log:User is active",
		Priority:    10,
		Enabled:     true,
	}

	created, err := service.CreateRule(ctx, input)
	if err != nil {
		t.Fatalf("CreateRule failed: %v", err)
	}

	retrieved, err := service.GetRule(ctx, "test-rule")
	if err != nil {
		t.Fatalf("GetRule failed: %v", err)
	}

	if retrieved.ID != created.ID {
		t.Errorf("Expected ID %d, got %d", created.ID, retrieved.ID)
	}
}

func TestGetRuleNotFound(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	_, err := service.GetRule(ctx, "nonexistent-rule")
	if err != ErrRuleNotFound {
		t.Errorf("Expected ErrRuleNotFound, got %v", err)
	}
}

func TestGetEnabledRules(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	rules := []RuleInput{
		{
			Name:        "rule-1",
			Description: "First rule",
			Condition:   "status == active",
			Action:      "log:Rule 1",
			Priority:    10,
			Enabled:     true,
		},
		{
			Name:        "rule-2",
			Description: "Second rule",
			Condition:   "count > 5",
			Action:      "log:Rule 2",
			Priority:    20,
			Enabled:     false,
		},
		{
			Name:        "rule-3",
			Description: "Third rule",
			Condition:   "type == premium",
			Action:      "log:Rule 3",
			Priority:    15,
			Enabled:     true,
		},
	}

	for _, input := range rules {
		_, err := service.CreateRule(ctx, &input)
		if err != nil {
			t.Fatalf("CreateRule failed: %v", err)
		}
	}

	enabledRules, err := service.GetEnabledRules(ctx)
	if err != nil {
		t.Fatalf("GetEnabledRules failed: %v", err)
	}

	if len(enabledRules) != 2 {
		t.Errorf("Expected 2 enabled rules, got %d", len(enabledRules))
	}

	if enabledRules[0].Priority < enabledRules[1].Priority {
		t.Error("Expected rules to be sorted by priority descending")
	}
}

func TestUpdateRule(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "log:User is active",
		Priority:    10,
		Enabled:     true,
	}

	_, err := service.CreateRule(ctx, input)
	if err != nil {
		t.Fatalf("CreateRule failed: %v", err)
	}

	updateInput := &RuleInput{
		Name:        "test-rule",
		Description: "Updated description",
		Condition:   "status == inactive",
		Action:      "log:User is inactive",
		Priority:    20,
		Enabled:     false,
	}

	updated, err := service.UpdateRule(ctx, "test-rule", updateInput)
	if err != nil {
		t.Fatalf("UpdateRule failed: %v", err)
	}

	if updated.Description != updateInput.Description {
		t.Errorf("Expected description %s, got %s", updateInput.Description, updated.Description)
	}

	if updated.Priority != updateInput.Priority {
		t.Errorf("Expected priority %d, got %d", updateInput.Priority, updated.Priority)
	}
}

func TestDeleteRule(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	input := &RuleInput{
		Name:        "test-rule",
		Description: "A test rule",
		Condition:   "status == active",
		Action:      "log:User is active",
		Priority:    10,
		Enabled:     true,
	}

	_, err := service.CreateRule(ctx, input)
	if err != nil {
		t.Fatalf("CreateRule failed: %v", err)
	}

	err = service.DeleteRule(ctx, "test-rule")
	if err != nil {
		t.Fatalf("DeleteRule failed: %v", err)
	}

	_, err = service.GetRule(ctx, "test-rule")
	if err != ErrRuleNotFound {
		t.Errorf("Expected ErrRuleNotFound after deletion, got %v", err)
	}
}

func TestEvaluateRuleEquals(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	rule := &repository.Rule{
		Condition: "status == active",
	}

	data := map[string]interface{}{
		"status": "active",
	}

	result, err := service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if !result {
		t.Error("Expected condition to evaluate to true")
	}

	data["status"] = "inactive"
	result, err = service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if result {
		t.Error("Expected condition to evaluate to false")
	}
}

func TestEvaluateRuleNotEquals(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	rule := &repository.Rule{
		Condition: "status != inactive",
	}

	data := map[string]interface{}{
		"status": "active",
	}

	result, err := service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if !result {
		t.Error("Expected condition to evaluate to true")
	}
}

func TestEvaluateRuleGreater(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	rule := &repository.Rule{
		Condition: "count > 5",
	}

	data := map[string]interface{}{
		"count": 10,
	}

	result, err := service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if !result {
		t.Error("Expected condition to evaluate to true")
	}

	data["count"] = 3
	result, err = service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if result {
		t.Error("Expected condition to evaluate to false")
	}
}

func TestEvaluateRuleLess(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	rule := &repository.Rule{
		Condition: "count < 5",
	}

	data := map[string]interface{}{
		"count": 3,
	}

	result, err := service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if !result {
		t.Error("Expected condition to evaluate to true")
	}

	data["count"] = 10
	result, err = service.EvaluateRule(ctx, rule, data)
	if err != nil {
		t.Fatalf("EvaluateRule failed: %v", err)
	}

	if result {
		t.Error("Expected condition to evaluate to false")
	}
}

func TestExecuteAction(t *testing.T) {
	service, _, cleanup := setupTestService(t)
	defer cleanup()

	ctx := context.Background()

	tests := []struct {
		name        string
		action      string
		data        map[string]interface{}
		expectError bool
	}{
		{
			name:        "log action",
			action:      "log:Test message",
			data:        map[string]interface{}{},
			expectError: false,
		},
		{
			name:   "set action",
			action: "set:key=value",
			data:   map[string]interface{}{},
			expectError: false,
		},
		{
			name:        "reject action",
			action:      "reject:Access denied",
			data:        map[string]interface{}{},
			expectError: true,
		},
		{
			name:        "invalid action",
			action:      "invalid",
			data:        map[string]interface{}{},
			expectError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := service.ExecuteAction(ctx, tt.action, tt.data)
			if tt.expectError && err == nil {
				t.Error("Expected error but got none")
			}
			if !tt.expectError && err != nil {
				t.Errorf("Expected no error but got: %v", err)
			}
		})
	}
}
