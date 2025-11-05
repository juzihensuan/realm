# Forwarding Rules Management

This document describes the forwarding rules management feature that allows users to create, configure, and control port forwarding rules.

## Overview

The forwarding rules system provides a complete end-to-end solution for managing network forwarding rules with:

- **Full CRUD Operations**: Create, Read, Update, and Delete forwarding rules
- **Runtime Control**: Start and stop rules on demand
- **Per-User Scoping**: Each user can only access their own rules
- **Status Indicators**: Real-time status display (RUNNING, STOPPED, ERROR)
- **Validation**: Comprehensive input validation with user-friendly error messages
- **Responsive UI**: Modern, intuitive interface for rule management

## Architecture

### Database Schema

The forwarding rules are stored in PostgreSQL using Prisma ORM:

```prisma
model ForwardingRule {
  id          String     @id @default(uuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  sourceHost  String
  sourcePort  Int
  destHost    String
  destPort    Int
  protocol    Protocol   @default(TCP)
  enabled     Boolean    @default(false)
  status      RuleStatus @default(STOPPED)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

enum Protocol {
  TCP
  UDP
  BOTH
}

enum RuleStatus {
  RUNNING
  STOPPED
  ERROR
}
```

### Backend API Endpoints

All endpoints require authentication via JWT token in the Authorization header.

#### List Rules
```
GET /api/forwarding-rules
```
Returns all forwarding rules for the authenticated user.

#### Get Single Rule
```
GET /api/forwarding-rules/:id
```
Returns a specific rule by ID (must belong to authenticated user).

#### Create Rule
```
POST /api/forwarding-rules
Content-Type: application/json

{
  "name": "My Rule",
  "description": "Optional description",
  "sourceHost": "0.0.0.0",
  "sourcePort": 8080,
  "destHost": "example.com",
  "destPort": 80,
  "protocol": "TCP"
}
```

#### Update Rule
```
PUT /api/forwarding-rules/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "sourcePort": 8081
}
```
Note: Rules must be stopped before they can be edited.

#### Delete Rule
```
DELETE /api/forwarding-rules/:id
```
Note: Rules must be stopped before they can be deleted.

#### Start Rule
```
POST /api/forwarding-rules/:id/start
```
Starts a stopped rule and changes status to RUNNING.

#### Stop Rule
```
POST /api/forwarding-rules/:id/stop
```
Stops a running rule and changes status to STOPPED.

### Frontend Components

The UI is built with React and TypeScript:

- **ForwardingRules.tsx** - Main page component with list and controls
- **ForwardingRuleForm.tsx** - Form for creating/editing rules
- **Modal.tsx** - Reusable modal component

### Validation Rules

#### Port Numbers
- Must be between 1 and 65535
- Both source and destination ports are required

#### Host Names
- Source host is required (can be IP or hostname)
- Destination host is required (can be IP or hostname)

#### Name
- Required field
- Maximum 100 characters

#### Description
- Optional field
- Maximum 500 characters

#### Protocol
- Must be one of: TCP, UDP, or BOTH
- Defaults to TCP

## Security

### Authentication
All API endpoints require a valid JWT token. The user ID is extracted from the token to ensure users can only access their own rules.

### Authorization
- Users can only view, create, edit, and delete their own rules
- Rules are automatically associated with the authenticated user
- On user deletion, all associated rules are automatically deleted (cascade)

### Validation
- Input validation on both frontend and backend
- Port numbers validated to be within valid range
- SQL injection prevention via Prisma parameterized queries

## Usage Examples

### Creating a Rule via API

```bash
curl -X POST http://localhost:3001/api/forwarding-rules \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "HTTP Forwarder",
    "description": "Forward local port 8080 to example.com",
    "sourceHost": "0.0.0.0",
    "sourcePort": 8080,
    "destHost": "example.com",
    "destPort": 80,
    "protocol": "TCP"
  }'
```

### Starting a Rule

```bash
curl -X POST http://localhost:3001/api/forwarding-rules/{rule-id}/start \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Stopping a Rule

```bash
curl -X POST http://localhost:3001/api/forwarding-rules/{rule-id}/stop \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Frontend Usage

1. Navigate to the main application
2. Click "Create Rule" to open the creation form
3. Fill in the required fields:
   - Name (required)
   - Description (optional)
   - Source host and port
   - Destination host and port
   - Protocol (TCP, UDP, or BOTH)
4. Click "Create Rule" to save
5. Use the "Start" button to activate the rule
6. Use "Edit" to modify (only when stopped)
7. Use "Delete" to remove (only when stopped)

## Status Indicators

- **RUNNING** (Green): Rule is currently active
- **STOPPED** (Gray): Rule is inactive
- **ERROR** (Red): Rule encountered an error

## Constraints

- Rules cannot be edited while running (must be stopped first)
- Rules cannot be deleted while running (must be stopped first)
- Each rule must have a unique combination of user, source host, and source port

## Migration

After implementing this feature, run the migration:

```bash
# Development
./scripts/migrate.sh create

# Or using Docker Compose
docker-compose exec backend npx prisma migrate dev
```

## Testing

### Manual Testing Checklist

- [ ] Create a new forwarding rule
- [ ] Edit an existing rule (when stopped)
- [ ] Try to edit a running rule (should fail)
- [ ] Start a rule
- [ ] Stop a rule
- [ ] Delete a rule (when stopped)
- [ ] Try to delete a running rule (should fail)
- [ ] Verify only user's own rules are visible
- [ ] Test validation errors (invalid ports, empty fields)
- [ ] Test all protocols (TCP, UDP, BOTH)

## Future Enhancements

Potential improvements for future versions:

- Real network forwarding integration (currently status tracking only)
- Rule templates for common configurations
- Bulk operations (start/stop multiple rules)
- Rule groups or tags for organization
- Usage statistics and metrics
- Rate limiting per user
- Rule scheduling (auto-start/stop times)
- Import/export rules
- Clone existing rules
- Search and filter functionality
