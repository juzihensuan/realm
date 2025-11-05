package rules

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/example/backend/internal/repository"
)

var (
	ErrRuleNotFound     = errors.New("rule not found")
	ErrInvalidCondition = errors.New("invalid condition")
	ErrInvalidAction    = errors.New("invalid action")
	ErrRuleExists       = errors.New("rule already exists")
)

type Service struct {
	repo *repository.Repository
}

func NewService(repo *repository.Repository) *Service {
	return &Service{repo: repo}
}

type RuleInput struct {
	Name        string
	Description string
	Condition   string
	Action      string
	Priority    int
	Enabled     bool
}

func (s *Service) CreateRule(ctx context.Context, input *RuleInput) (*repository.Rule, error) {
	if err := s.validateCondition(input.Condition); err != nil {
		return nil, err
	}

	if err := s.validateAction(input.Action); err != nil {
		return nil, err
	}

	rule := &repository.Rule{
		Name:        input.Name,
		Description: input.Description,
		Condition:   input.Condition,
		Action:      input.Action,
		Priority:    input.Priority,
		Enabled:     input.Enabled,
	}

	if err := s.repo.CreateRule(ctx, rule); err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return nil, ErrRuleExists
		}
		return nil, err
	}

	return rule, nil
}

func (s *Service) GetRule(ctx context.Context, name string) (*repository.Rule, error) {
	rule, err := s.repo.GetRuleByName(ctx, name)
	if err != nil {
		return nil, ErrRuleNotFound
	}
	return rule, nil
}

func (s *Service) GetEnabledRules(ctx context.Context) ([]*repository.Rule, error) {
	return s.repo.GetEnabledRules(ctx)
}

func (s *Service) UpdateRule(ctx context.Context, name string, input *RuleInput) (*repository.Rule, error) {
	if err := s.validateCondition(input.Condition); err != nil {
		return nil, err
	}

	if err := s.validateAction(input.Action); err != nil {
		return nil, err
	}

	existing, err := s.repo.GetRuleByName(ctx, name)
	if err != nil {
		return nil, ErrRuleNotFound
	}

	existing.Description = input.Description
	existing.Condition = input.Condition
	existing.Action = input.Action
	existing.Priority = input.Priority
	existing.Enabled = input.Enabled

	if err := s.repo.UpdateRule(ctx, existing); err != nil {
		return nil, err
	}

	return existing, nil
}

func (s *Service) DeleteRule(ctx context.Context, name string) error {
	return s.repo.DeleteRule(ctx, name)
}

func (s *Service) EvaluateRule(ctx context.Context, rule *repository.Rule, data map[string]interface{}) (bool, error) {
	result, err := s.evaluateCondition(rule.Condition, data)
	if err != nil {
		return false, err
	}
	return result, nil
}

func (s *Service) ExecuteAction(ctx context.Context, action string, data map[string]interface{}) error {
	parts := strings.SplitN(action, ":", 2)
	if len(parts) != 2 {
		return ErrInvalidAction
	}

	actionType := parts[0]
	actionValue := parts[1]

	switch actionType {
	case "log":
		fmt.Printf("[RULE ACTION] %s\n", actionValue)
	case "set":
		keyValue := strings.SplitN(actionValue, "=", 2)
		if len(keyValue) == 2 {
			data[keyValue[0]] = keyValue[1]
		}
	case "reject":
		return fmt.Errorf("action rejected: %s", actionValue)
	default:
		return ErrInvalidAction
	}

	return nil
}

func (s *Service) validateCondition(condition string) error {
	if condition == "" {
		return ErrInvalidCondition
	}

	validOperators := []string{"==", "!=", ">", "<", ">=", "<=", "contains", "startsWith", "endsWith"}
	hasOperator := false
	for _, op := range validOperators {
		if strings.Contains(condition, op) {
			hasOperator = true
			break
		}
	}

	if !hasOperator {
		return ErrInvalidCondition
	}

	return nil
}

func (s *Service) validateAction(action string) error {
	if action == "" {
		return ErrInvalidAction
	}

	parts := strings.SplitN(action, ":", 2)
	if len(parts) != 2 {
		return ErrInvalidAction
	}

	actionType := parts[0]
	validActions := []string{"log", "set", "reject", "notify"}
	isValid := false
	for _, valid := range validActions {
		if actionType == valid {
			isValid = true
			break
		}
	}

	if !isValid {
		return ErrInvalidAction
	}

	return nil
}

func (s *Service) evaluateCondition(condition string, data map[string]interface{}) (bool, error) {
	for op, eval := range map[string]func(string, map[string]interface{}) (bool, error){
		"==": s.evalEquals,
		"!=": s.evalNotEquals,
		">":  s.evalGreater,
		"<":  s.evalLess,
	} {
		if strings.Contains(condition, op) {
			return eval(condition, data)
		}
	}

	return false, ErrInvalidCondition
}

func (s *Service) evalEquals(condition string, data map[string]interface{}) (bool, error) {
	parts := strings.SplitN(condition, "==", 2)
	if len(parts) != 2 {
		return false, ErrInvalidCondition
	}

	key := strings.TrimSpace(parts[0])
	expected := strings.Trim(strings.TrimSpace(parts[1]), `"'`)

	if val, ok := data[key]; ok {
		return fmt.Sprintf("%v", val) == expected, nil
	}

	return false, nil
}

func (s *Service) evalNotEquals(condition string, data map[string]interface{}) (bool, error) {
	parts := strings.SplitN(condition, "!=", 2)
	if len(parts) != 2 {
		return false, ErrInvalidCondition
	}

	key := strings.TrimSpace(parts[0])
	expected := strings.Trim(strings.TrimSpace(parts[1]), `"'`)

	if val, ok := data[key]; ok {
		return fmt.Sprintf("%v", val) != expected, nil
	}

	return true, nil
}

func (s *Service) evalGreater(condition string, data map[string]interface{}) (bool, error) {
	parts := strings.SplitN(condition, ">", 2)
	if len(parts) != 2 {
		return false, ErrInvalidCondition
	}

	key := strings.TrimSpace(parts[0])
	
	val, ok := data[key]
	if !ok {
		return false, nil
	}

	var valNum float64
	switch v := val.(type) {
	case int:
		valNum = float64(v)
	case int64:
		valNum = float64(v)
	case float64:
		valNum = v
	default:
		return false, ErrInvalidCondition
	}

	var expectedNum float64
	if _, err := fmt.Sscanf(strings.TrimSpace(parts[1]), "%f", &expectedNum); err != nil {
		return false, ErrInvalidCondition
	}

	return valNum > expectedNum, nil
}

func (s *Service) evalLess(condition string, data map[string]interface{}) (bool, error) {
	parts := strings.SplitN(condition, "<", 2)
	if len(parts) != 2 {
		return false, ErrInvalidCondition
	}

	key := strings.TrimSpace(parts[0])
	
	val, ok := data[key]
	if !ok {
		return false, nil
	}

	var valNum float64
	switch v := val.(type) {
	case int:
		valNum = float64(v)
	case int64:
		valNum = float64(v)
	case float64:
		valNum = v
	default:
		return false, ErrInvalidCondition
	}

	var expectedNum float64
	if _, err := fmt.Sscanf(strings.TrimSpace(parts[1]), "%f", &expectedNum); err != nil {
		return false, ErrInvalidCondition
	}

	return valNum < expectedNum, nil
}
