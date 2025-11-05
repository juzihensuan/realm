#!/usr/bin/env python3
"""
Script to validate the OpenAPI specification.
"""

import json
import yaml
import sys


def validate_openapi_json():
    """Validate openapi.json file."""
    try:
        with open("openapi.json", "r") as f:
            spec = json.load(f)
        
        assert spec.get("openapi") == "3.1.0", "OpenAPI version should be 3.1.0"
        assert "info" in spec, "Missing info section"
        assert "paths" in spec, "Missing paths section"
        assert "components" in spec, "Missing components section"
        
        info = spec["info"]
        assert "title" in info, "Missing title in info"
        assert "version" in info, "Missing version in info"
        assert "description" in info, "Missing description in info"
        
        print("✓ openapi.json is valid")
        return True
    except Exception as e:
        print(f"✗ openapi.json validation failed: {e}")
        return False


def validate_openapi_yaml():
    """Validate openapi.yaml file."""
    try:
        with open("openapi.yaml", "r") as f:
            spec = yaml.safe_load(f)
        
        assert spec.get("openapi") == "3.1.0", "OpenAPI version should be 3.1.0"
        assert "info" in spec, "Missing info section"
        assert "paths" in spec, "Missing paths section"
        assert "components" in spec, "Missing components section"
        
        print("✓ openapi.yaml is valid")
        return True
    except Exception as e:
        print(f"✗ openapi.yaml validation failed: {e}")
        return False


def validate_endpoints_coverage():
    """Validate that all required endpoints are documented."""
    try:
        with open("openapi.json", "r") as f:
            spec = json.load(f)
        
        paths = spec["paths"]
        
        required_categories = {
            "Authentication": ["/auth/register", "/auth/login", "/auth/refresh"],
            "User Management": ["/users/me", "/users", "/users/{username}"],
            "Rule Operations": ["/rules", "/rules/{rule_id}"],
            "Statistics": ["/stats", "/stats/users/{username}"],
            "Quotas": ["/quotas/{username}"],
            "Rate Limits": ["/rate-limits", "/rate-limits/{tier}"]
        }
        
        all_endpoints_present = True
        
        for category, endpoints in required_categories.items():
            for endpoint in endpoints:
                if endpoint not in paths:
                    print(f"✗ Missing endpoint: {endpoint} ({category})")
                    all_endpoints_present = False
        
        if all_endpoints_present:
            print("✓ All required endpoints are documented")
        
        return all_endpoints_present
    except Exception as e:
        print(f"✗ Endpoint coverage validation failed: {e}")
        return False


def main():
    """Run all validations."""
    print("Validating OpenAPI Specification...")
    print()
    
    results = []
    
    results.append(validate_openapi_json())
    results.append(validate_openapi_yaml())
    results.append(validate_endpoints_coverage())
    
    print()
    
    if all(results):
        print("✅ All validations passed!")
        return 0
    else:
        print("❌ Some validations failed")
        return 1


if __name__ == "__main__":
    sys.exit(main())
