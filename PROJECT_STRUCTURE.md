# Project Structure

This document provides an overview of the project structure and organization.

## Directory Layout

```
.
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI/CD pipeline
├── backend/                       # Backend API application
│   ├── prisma/
│   │   └── schema.prisma         # Database schema definition
│   ├── src/
│   │   ├── routes/               # API route handlers
│   │   │   ├── auth.ts          # Authentication endpoints
│   │   │   └── users.ts         # User management endpoints
│   │   ├── scripts/
│   │   │   └── seed.ts          # Database seeding script
│   │   └── index.ts             # Application entry point
│   ├── .dockerignore            # Docker build exclusions
│   ├── .eslintrc.json           # ESLint configuration
│   ├── .prettierrc              # Prettier configuration
│   ├── Dockerfile               # Multi-stage Docker build
│   ├── package.json             # Node.js dependencies
│   └── tsconfig.json            # TypeScript configuration
├── frontend/                      # React frontend application
│   ├── src/
│   │   ├── App.tsx              # Main application component
│   │   ├── main.tsx             # Application entry point
│   │   ├── index.css            # Global styles
│   │   └── vite-env.d.ts        # Vite environment types
│   ├── .dockerignore            # Docker build exclusions
│   ├── .eslintrc.cjs            # ESLint configuration
│   ├── .prettierrc              # Prettier configuration
│   ├── Dockerfile               # Multi-stage Docker build
│   ├── index.html               # HTML template
│   ├── nginx.conf               # Production Nginx config
│   ├── package.json             # Node.js dependencies
│   ├── tsconfig.json            # TypeScript configuration
│   ├── tsconfig.node.json       # TypeScript config for Node
│   └── vite.config.ts           # Vite build configuration
├── docs/                         # Documentation
│   ├── DEPLOYMENT.md            # Deployment guide
│   └── OPERATIONS.md            # Operations guide
├── scripts/                      # Operational scripts
│   ├── health-check.sh          # Service health verification
│   ├── logs.sh                  # View service logs
│   ├── migrate.sh               # Database migrations
│   ├── seed.sh                  # Seed database
│   ├── setup.sh                 # Initial setup
│   ├── start.sh                 # One-command startup
│   └── stop.sh                  # Stop all services
├── .env.example                  # Environment variable template
├── .gitignore                    # Git exclusions
├── CHANGELOG.md                  # Version history
├── CONTRIBUTING.md               # Contribution guidelines
├── docker-compose.yml            # Development orchestration
├── docker-compose.prod.yml       # Production orchestration
├── Makefile                      # Make commands
├── package.json                  # Root package.json
├── QUICKSTART.md                 # Quick start guide
└── README.md                     # Main documentation
```

## Component Overview

### Backend (`/backend`)

**Technology Stack:**
- Node.js 20 with TypeScript
- Express.js for REST API
- Prisma ORM for PostgreSQL
- MongoDB driver for Realm
- JWT for authentication
- Zod for validation
- Bcrypt for password hashing

**Key Features:**
- RESTful API endpoints
- Database migrations with Prisma
- User authentication and authorization
- MongoDB/Realm integration
- Health check endpoint
- Structured error handling

**API Endpoints:**
- `GET /health` - Health check
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user by ID

### Frontend (`/frontend`)

**Technology Stack:**
- React 18 with TypeScript
- Vite for build tooling
- CSS for styling

**Key Features:**
- Hot module replacement (HMR) in development
- Production-ready Nginx configuration
- API integration with backend
- Health check monitoring

### Infrastructure

**Docker Services:**
1. **PostgreSQL 15** - Primary database
   - Alpine-based for smaller image size
   - Persistent volume storage
   - Health checks configured

2. **MongoDB 6** - Realm database
   - Persistent volume storage
   - Health checks configured

3. **Backend API**
   - Multi-stage Dockerfile (dev/prod)
   - Auto-restart on failure
   - Volume mounting for development

4. **Frontend**
   - Multi-stage Dockerfile (dev/prod)
   - Nginx reverse proxy in production
   - Volume mounting for development

**Networking:**
- All services on isolated Docker network
- Port exposure for external access
- Service name-based DNS resolution

### Scripts (`/scripts`)

Bash scripts for common operations:

1. **setup.sh** - Initial project setup
   - Creates `.env` from template
   - Validates prerequisites

2. **start.sh** - One-command startup
   - Starts databases first
   - Runs migrations
   - Seeds admin user
   - Starts all services
   - Shows access URLs

3. **stop.sh** - Stop all services
   - Graceful shutdown

4. **logs.sh** - View service logs
   - All services or specific service
   - Follow mode by default

5. **migrate.sh** - Database operations
   - Run migrations
   - Create migrations
   - Reset database

6. **seed.sh** - Seed database
   - Creates admin user
   - Uses environment variables

7. **health-check.sh** - System health
   - Checks all containers
   - Verifies HTTP endpoints
   - Tests database connectivity

### CI/CD (`.github/workflows`)

GitHub Actions pipeline with three jobs:

1. **backend-test**
   - PostgreSQL and MongoDB services
   - Dependency installation
   - Prisma client generation
   - Migration execution
   - Linting
   - Build verification

2. **frontend-test**
   - Dependency installation
   - Linting
   - Build verification

3. **docker-build**
   - Backend image build
   - Frontend image build
   - Build caching

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

### Documentation (`/docs`)

1. **DEPLOYMENT.md** - Comprehensive deployment guide
   - Pre-deployment checklist
   - Docker deployment steps
   - Cloud platform guides (AWS, GCP, DigitalOcean)
   - Security considerations
   - Monitoring setup
   - Backup strategy

2. **OPERATIONS.md** - Day-to-day operations
   - Common operations
   - Database operations
   - Monitoring and debugging
   - Maintenance tasks
   - Troubleshooting
   - Emergency procedures
   - Runbooks

### Configuration Files

**Environment:**
- `.env.example` - Template with all variables
- `.env` - Local configuration (git-ignored)

**Docker:**
- `docker-compose.yml` - Development configuration
- `docker-compose.prod.yml` - Production configuration
- `.dockerignore` - Build exclusions

**Code Quality:**
- `.eslintrc.json` / `.eslintrc.cjs` - Linting rules
- `.prettierrc` - Code formatting rules
- `tsconfig.json` - TypeScript configuration

**Package Management:**
- `package.json` - Root workspace management
- `backend/package.json` - Backend dependencies
- `frontend/package.json` - Frontend dependencies

## Key Design Decisions

### Why Docker Compose?

- **Simplicity**: Easy local development setup
- **Consistency**: Same environment across team
- **Isolation**: Services don't interfere with host
- **Portability**: Works on any platform
- **Production-ready**: Can deploy with same configuration

### Why Prisma?

- **Type Safety**: Full TypeScript integration
- **Migrations**: Built-in migration system
- **Developer Experience**: Excellent tooling
- **Schema First**: Clear database structure
- **Query Builder**: Type-safe queries

### Why Vite?

- **Speed**: Faster development builds
- **Modern**: Native ES modules
- **Simplicity**: Minimal configuration
- **Hot Reload**: Instant updates
- **Production**: Optimized builds

### Why Scripts?

- **Convenience**: One-command operations
- **Documentation**: Self-documenting operations
- **Automation**: Repeatable processes
- **Error Handling**: Consistent error messages
- **Onboarding**: Easy for new developers

## Data Flow

### Development Mode

```
Developer → Scripts → Docker Compose → Services
                           ↓
                    [PostgreSQL, MongoDB]
                           ↓
                       [Backend]
                           ↓
                       [Frontend]
```

### Production Mode

```
User → Nginx (Frontend) → Backend API → [PostgreSQL, MongoDB]
```

### CI/CD Pipeline

```
Git Push → GitHub Actions → [Test, Lint, Build] → Pass/Fail
```

## Security Considerations

1. **Environment Variables**: Sensitive data in `.env`
2. **Password Hashing**: Bcrypt with salt rounds
3. **JWT Secrets**: Configurable per environment
4. **Docker Isolation**: Network separation
5. **Database Authentication**: Password-protected
6. **HTTPS Ready**: Nginx SSL configuration

## Scalability

**Horizontal Scaling:**
- Backend API can scale with load balancer
- Frontend served via CDN
- Database replication available

**Vertical Scaling:**
- Resource limits configurable in Docker Compose
- Database size adjustable

## Monitoring Points

1. **Health Endpoints**: `/health` for API
2. **Docker Health Checks**: All services monitored
3. **Database Connections**: Tracked and logged
4. **Application Logs**: Centralized via Docker
5. **Error Tracking**: Console and file logs

## Development Workflow

1. Clone repository
2. Run `./scripts/start.sh`
3. Make changes (hot-reload active)
4. Test locally
5. Commit and push
6. CI pipeline validates
7. Merge to main
8. Deploy to production

## Production Deployment

1. Configure production environment
2. Build images
3. Run migrations
4. Seed initial data
5. Start services
6. Configure reverse proxy/load balancer
7. Set up monitoring
8. Configure backups

## Maintenance

**Daily:**
- Check health endpoints
- Review logs

**Weekly:**
- Update dependencies
- Review security alerts
- Test backups

**Monthly:**
- Full backup verification
- Performance review
- Documentation updates
