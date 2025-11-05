"""
Test suite for the REST API with OpenAPI documentation.
"""

import pytest
from fastapi.testclient import TestClient
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from main import app


@pytest.fixture
def client():
    """Create test client."""
    with TestClient(app) as test_client:
        yield test_client


class TestOpenAPIDocumentation:
    """Test OpenAPI documentation endpoints."""
    
    def test_root_endpoint(self, client):
        """Test root endpoint returns API information."""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["version"] == "1.0.0"
        assert data["documentation"] == "/docs"
        assert data["openapi_spec"] == "/openapi.json"
    
    def test_openapi_json_endpoint(self, client):
        """Test OpenAPI JSON specification is accessible."""
        response = client.get("/openapi.json")
        assert response.status_code == 200
        spec = response.json()
        assert spec["openapi"] == "3.1.0"
        assert "paths" in spec
        assert "components" in spec
    
    def test_swagger_ui_accessible(self, client):
        """Test Swagger UI documentation page is accessible."""
        response = client.get("/docs")
        assert response.status_code == 200
        assert b"swagger-ui" in response.content
    
    def test_redoc_accessible(self, client):
        """Test ReDoc documentation page is accessible."""
        response = client.get("/redoc")
        assert response.status_code == 200
        assert b"redoc" in response.content.lower()


class TestAuthentication:
    """Test authentication endpoints."""
    
    def test_register_user(self, client):
        """Test user registration."""
        response = client.post(
            "/auth/register",
            json={
                "username": "newuser",
                "email": "newuser@example.com",
                "password": "password123",
                "full_name": "New User"
            }
        )
        assert response.status_code == 201
        data = response.json()
        assert data["username"] == "newuser"
        assert data["email"] == "newuser@example.com"
        assert "hashed_password" not in data
    
    def test_login_user(self, client):
        """Test user login."""
        client.post(
            "/auth/register",
            json={
                "username": "loginuser",
                "email": "login@example.com",
                "password": "password123"
            }
        )
        
        response = client.post(
            "/auth/login",
            json={
                "username": "loginuser",
                "password": "password123"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["expires_in"] > 0
    
    def test_login_invalid_credentials(self, client):
        """Test login with invalid credentials."""
        response = client.post(
            "/auth/login",
            json={
                "username": "nonexistent",
                "password": "wrongpassword"
            }
        )
        assert response.status_code == 401


class TestUserManagement:
    """Test user management endpoints."""
    
    @staticmethod
    def get_auth_token(client):
        """Helper to get authentication token."""
        client.post(
            "/auth/register",
            json={
                "username": "authuser",
                "email": "auth@example.com",
                "password": "password123"
            }
        )
        response = client.post(
            "/auth/login",
            json={
                "username": "authuser",
                "password": "password123"
            }
        )
        return response.json()["access_token"]
    
    def test_get_current_user(self, client):
        """Test getting current user information."""
        token = self.get_auth_token(client)
        response = client.get(
            "/users/me",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["username"] == "authuser"
    
    def test_unauthorized_access(self, client):
        """Test accessing protected endpoint without token."""
        response = client.get("/users/me")
        assert response.status_code == 403


class TestRuleOperations:
    """Test rule operations endpoints."""
    
    @staticmethod
    def get_auth_token(client):
        """Helper to get authentication token."""
        client.post(
            "/auth/register",
            json={
                "username": "ruleuser",
                "email": "rule@example.com",
                "password": "password123"
            }
        )
        response = client.post(
            "/auth/login",
            json={
                "username": "ruleuser",
                "password": "password123"
            }
        )
        return response.json()["access_token"]
    
    def test_create_rule(self, client):
        """Test creating a new rule."""
        token = self.get_auth_token(client)
        response = client.post(
            "/rules",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "Test Rule",
                "description": "A test rule",
                "condition": "priority > 5",
                "action": "alert",
                "enabled": True,
                "priority": 10
            }
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Test Rule"
        assert "id" in data
    
    def test_list_rules(self, client):
        """Test listing rules."""
        token = self.get_auth_token(client)
        response = client.get(
            "/rules",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        assert isinstance(response.json(), list)


class TestStatistics:
    """Test statistics endpoints."""
    
    @staticmethod
    def get_auth_token(client):
        """Helper to get authentication token."""
        client.post(
            "/auth/register",
            json={
                "username": "statsuser",
                "email": "stats@example.com",
                "password": "password123"
            }
        )
        response = client.post(
            "/auth/login",
            json={
                "username": "statsuser",
                "password": "password123"
            }
        )
        return response.json()["access_token"]
    
    def test_get_statistics(self, client):
        """Test getting system statistics."""
        token = self.get_auth_token(client)
        response = client.get(
            "/stats",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_requests" in data
        assert "total_users" in data
        assert "total_rules" in data


class TestQuotas:
    """Test quota management endpoints."""
    
    @staticmethod
    def get_auth_token(client):
        """Helper to get authentication token."""
        client.post(
            "/auth/register",
            json={
                "username": "quotauser",
                "email": "quota@example.com",
                "password": "password123"
            }
        )
        response = client.post(
            "/auth/login",
            json={
                "username": "quotauser",
                "password": "password123"
            }
        )
        return response.json()["access_token"]
    
    def test_get_user_quota(self, client):
        """Test getting user quota information."""
        token = self.get_auth_token(client)
        response = client.get(
            "/quotas/quotauser",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "quota_limit" in data
        assert "quota_used" in data
        assert "quota_remaining" in data


class TestRateLimits:
    """Test rate limit endpoints."""
    
    @staticmethod
    def get_auth_token(client):
        """Helper to get authentication token."""
        client.post(
            "/auth/register",
            json={
                "username": "ratelimituser",
                "email": "ratelimit@example.com",
                "password": "password123"
            }
        )
        response = client.post(
            "/auth/login",
            json={
                "username": "ratelimituser",
                "password": "password123"
            }
        )
        return response.json()["access_token"]
    
    def test_get_rate_limits(self, client):
        """Test getting all rate limit tiers."""
        token = self.get_auth_token(client)
        response = client.get(
            "/rate-limits",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 3
        
        tiers = [tier["tier"] for tier in data]
        assert "basic" in tiers
        assert "premium" in tiers
        assert "enterprise" in tiers
    
    def test_get_rate_limit_tier(self, client):
        """Test getting specific rate limit tier."""
        token = self.get_auth_token(client)
        response = client.get(
            "/rate-limits/premium",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "premium"
        assert "requests_per_minute" in data


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
