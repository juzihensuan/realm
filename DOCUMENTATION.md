# API Documentation Guide

This document provides comprehensive information about the OpenAPI/Swagger documentation for this REST API.

## Quick Links

- **Swagger UI**: http://localhost:8000/docs (Interactive API documentation)
- **ReDoc**: http://localhost:8000/redoc (Alternative documentation UI)
- **OpenAPI JSON**: http://localhost:8000/openapi.json (Machine-readable spec)
- **OpenAPI YAML**: `openapi.yaml` (Version-controlled spec file)

## Documentation Features

### 1. Auto-Generated OpenAPI Specification

The API documentation is automatically generated from the code using FastAPI's built-in OpenAPI support. This ensures:

- **Always Up-to-Date**: Documentation is generated directly from code
- **Type Safety**: Pydantic models ensure accurate request/response schemas
- **Interactive Testing**: Swagger UI allows testing endpoints directly

### 2. Comprehensive Endpoint Coverage

All API endpoints are fully documented with:

#### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login (returns JWT token)
- `POST /auth/refresh` - Token refresh

#### User Management
- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update current user
- `GET /users` - List all users (paginated)
- `GET /users/{username}` - Get specific user
- `DELETE /users/{username}` - Delete user

#### Rule Operations
- `POST /rules` - Create new rule
- `GET /rules` - List rules (paginated, filterable)
- `GET /rules/{rule_id}` - Get specific rule
- `PUT /rules/{rule_id}` - Update rule
- `DELETE /rules/{rule_id}` - Delete rule

#### Statistics
- `GET /stats` - Get system statistics
- `GET /stats/users/{username}` - Get user-specific statistics

#### Quotas
- `GET /quotas/{username}` - Get user quota information
- `PUT /quotas/{username}` - Update user quota limit
- `POST /quotas/{username}/reset` - Reset user quota usage

#### Rate Limits
- `GET /rate-limits` - List all rate limit tiers
- `GET /rate-limits/{tier}` - Get specific tier details
- `PUT /users/{username}/rate-limit-tier` - Update user's rate limit tier

### 3. Authentication Documentation

The API uses JWT (JSON Web Token) bearer authentication. The OpenAPI spec includes:

- Security scheme definition (HTTP Bearer)
- Per-endpoint security requirements
- Example authentication headers
- Token expiration information

### 4. Request/Response Schemas

Every endpoint includes:

- **Request Body Schema**: Required and optional fields with validation rules
- **Response Schema**: Expected response structure with field descriptions
- **Error Responses**: Standard error formats (400, 401, 404, 422, 500)
- **Field Constraints**: Min/max lengths, value ranges, format requirements

### 5. Model Documentation

All Pydantic models are documented with:
- Field descriptions
- Field types
- Validation constraints
- Example values
- Default values

## Using the Documentation

### Swagger UI (`/docs`)

1. **Browse Endpoints**: Endpoints are organized by tags (Authentication, User Management, etc.)
2. **Try It Out**: Click "Try it out" to test endpoints interactively
3. **Authenticate**: Click "Authorize" to add your JWT token for protected endpoints
4. **View Responses**: See actual responses with status codes and data

### ReDoc (`/redoc`)

- Clean, three-panel layout
- Download OpenAPI spec
- Deep linking to specific endpoints
- Better for reading documentation (less interactive than Swagger UI)

### OpenAPI Spec Files

The OpenAPI specification is available in two formats:

1. **JSON** (`openapi.json`):
   - Machine-readable format
   - Used by code generation tools
   - Directly accessible via `/openapi.json` endpoint

2. **YAML** (`openapi.yaml`):
   - Human-readable format
   - Better for version control diffs
   - Can be imported into API tools

## Validation

The OpenAPI specification is validated automatically:

```bash
# Run validation script
python validate_openapi.py
```

This checks:
- ✓ OpenAPI version compliance (3.1.0)
- ✓ Required sections (info, paths, components)
- ✓ Endpoint coverage for all required features
- ✓ Valid JSON/YAML syntax

## Generating/Updating Documentation

To regenerate the OpenAPI specification files:

```bash
python generate_openapi_spec.py
```

This will:
1. Load the FastAPI application
2. Generate OpenAPI specification
3. Save to `openapi.json` and `openapi.yaml`
4. Validate the generated specs

**Note**: The specification is automatically generated when the server starts, so the live endpoint always reflects the current code.

## Version Control

The OpenAPI specification files (`openapi.json` and `openapi.yaml`) are kept under version control to:

- Track API changes over time
- Enable API versioning
- Facilitate code reviews
- Support CI/CD validation
- Enable documentation hosting

## Integration with Development Tools

The OpenAPI spec can be used with:

### Code Generators
- **OpenAPI Generator**: Generate client SDKs in multiple languages
- **Swagger Codegen**: Generate server stubs and clients

### API Testing
- **Postman**: Import OpenAPI spec to create test collections
- **Insomnia**: Import for API testing
- **Dredd**: API contract testing

### Documentation Hosting
- **SwaggerHub**: Host and share documentation
- **ReadTheDocs**: Include API docs in project documentation
- **GitHub Pages**: Serve static documentation

### Validation Tools
- **Spectral**: Lint and validate OpenAPI specs
- **OpenAPI Spec Validator**: Python-based validation
- **swagger-cli**: Command-line validation

## Example Usage

### 1. View Documentation
```bash
# Start the server
python main.py

# Open in browser
open http://localhost:8000/docs
```

### 2. Export Specification
```bash
# Download JSON spec
curl http://localhost:8000/openapi.json > my-api-spec.json

# Use the YAML file from repo
cp openapi.yaml /path/to/other/project/
```

### 3. Generate Client SDK
```bash
# Using OpenAPI Generator
openapi-generator-cli generate \
  -i openapi.json \
  -g python \
  -o ./client-sdk/

# Using Swagger Codegen
swagger-codegen generate \
  -i openapi.json \
  -l typescript-axios \
  -o ./typescript-client/
```

## Standards Compliance

This API documentation follows:

- **OpenAPI 3.1.0 Specification**
- **JSON Schema Draft 2020-12**
- **HTTP/1.1 Standards (RFC 7231)**
- **OAuth 2.0 / JWT Best Practices**
- **RESTful API Design Principles**

## Maintenance

The documentation is maintained through:

1. **Code Comments**: Docstrings on endpoints become descriptions
2. **Pydantic Models**: Field descriptions and constraints
3. **FastAPI Configuration**: API metadata (title, version, description)
4. **Manual Updates**: Edit `main.py` to update documentation

## Support

For API documentation issues:

1. Check that the server is running
2. Verify the OpenAPI spec is valid (`python validate_openapi.py`)
3. Regenerate the spec if needed (`python generate_openapi_spec.py`)
4. Review the FastAPI logs for errors
