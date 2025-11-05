# REST API with OpenAPI Documentation

A comprehensive REST API featuring JWT authentication, user management, rule operations, statistics, quotas, and rate limiting with auto-generated OpenAPI/Swagger documentation.

## Features

### 🔐 Authentication
- JWT-based authentication
- User registration and login
- Token refresh mechanism
- Secure password hashing with bcrypt

### 👥 User Management
- Complete CRUD operations
- User profile management
- User listing with pagination
- Account deletion

### 📋 Rule Operations
- Create, read, update, and delete rules
- Rule prioritization
- Enable/disable rules
- Filter rules by status

### 📊 Statistics
- System-wide statistics
- Per-user statistics
- Quota usage tracking
- Rules analytics

### 💰 Quotas
- User quota management
- Usage tracking
- Quota updates and resets
- Remaining quota calculation

### ⚡ Rate Limits
- Multiple tier support (basic, premium, enterprise)
- Configurable limits per minute/hour/day
- Burst size configuration
- Per-user tier assignment

## Quick Start

### Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### Accessing Documentation

Once the server is running, you can access the documentation at:

- **Swagger UI (Interactive)**: http://localhost:8000/docs
- **ReDoc (Alternative UI)**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## OpenAPI Specification

The OpenAPI specification is automatically generated from the code and is available in multiple formats:

### Accessing the Spec

1. **Live endpoint**: GET http://localhost:8000/openapi.json
2. **Version controlled files**:
   - `openapi.json` - JSON format
   - `openapi.yaml` - YAML format

### Generating Spec Files

To generate/update the OpenAPI specification files:

```bash
python generate_openapi_spec.py
```

This will create/update:
- `openapi.json` - Machine-readable JSON format
- `openapi.yaml` - Human-readable YAML format

These files are kept under version control to track API changes over time.

## API Usage Examples

### 1. Register a New User

```bash
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "securepass123",
    "full_name": "John Doe"
  }'
```

### 2. Login and Get Access Token

```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "securepass123"
  }'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### 3. Create a Rule (Authenticated)

```bash
curl -X POST "http://localhost:8000/rules" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "High Priority Alert",
    "description": "Alert on high priority events",
    "condition": "priority > 8",
    "action": "alert",
    "enabled": true,
    "priority": 10
  }'
```

### 4. Get Statistics

```bash
curl -X GET "http://localhost:8000/stats" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Check User Quota

```bash
curl -X GET "http://localhost:8000/quotas/johndoe" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 6. Get Rate Limits

```bash
curl -X GET "http://localhost:8000/rate-limits" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## API Endpoints Overview

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get token
- `POST /auth/refresh` - Refresh access token

### User Management
- `GET /users/me` - Get current user
- `PUT /users/me` - Update current user
- `GET /users` - List all users
- `GET /users/{username}` - Get specific user
- `DELETE /users/{username}` - Delete user

### Rule Operations
- `POST /rules` - Create rule
- `GET /rules` - List rules
- `GET /rules/{rule_id}` - Get specific rule
- `PUT /rules/{rule_id}` - Update rule
- `DELETE /rules/{rule_id}` - Delete rule

### Statistics
- `GET /stats` - Get system statistics
- `GET /stats/users/{username}` - Get user statistics

### Quotas
- `GET /quotas/{username}` - Get user quota
- `PUT /quotas/{username}` - Update user quota
- `POST /quotas/{username}/reset` - Reset user quota

### Rate Limits
- `GET /rate-limits` - List all rate limit tiers
- `GET /rate-limits/{tier}` - Get specific tier
- `PUT /users/{username}/rate-limit-tier` - Update user tier

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Tokens expire after 30 minutes. Use the `/auth/refresh` endpoint to get a new token.

## Rate Limit Tiers

| Tier | Requests/Min | Requests/Hour | Requests/Day | Burst Size |
|------|--------------|---------------|--------------|------------|
| Basic | 60 | 1,000 | 10,000 | 10 |
| Premium | 300 | 10,000 | 100,000 | 50 |
| Enterprise | 1,000 | 50,000 | 1,000,000 | 200 |

## Development

### Running Tests

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

### Validating OpenAPI Spec

The OpenAPI specification is automatically validated by FastAPI. You can also validate it using external tools:

```bash
# Using openapi-spec-validator
pip install openapi-spec-validator
openapi-spec-validator openapi.yaml
```

## Project Structure

```
.
├── main.py                    # Main API application
├── generate_openapi_spec.py   # Script to generate spec files
├── requirements.txt           # Python dependencies
├── openapi.json              # OpenAPI spec (JSON format)
├── openapi.yaml              # OpenAPI spec (YAML format)
└── README.md                 # This file
```

## Technology Stack

- **FastAPI**: Modern, fast web framework for building APIs
- **Pydantic**: Data validation using Python type annotations
- **JWT**: JSON Web Tokens for authentication
- **Bcrypt**: Secure password hashing
- **Uvicorn**: ASGI server for running the application

## Security Considerations

⚠️ **Important**: This is a reference implementation. For production use:

1. Change the `SECRET_KEY` in `main.py` to a secure random string
2. Use environment variables for sensitive configuration
3. Implement proper database storage (currently uses in-memory storage)
4. Add HTTPS/TLS encryption
5. Implement actual rate limiting middleware
6. Add comprehensive input validation
7. Set up proper logging and monitoring
8. Implement CORS policies as needed

## License

MIT License
