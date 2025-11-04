# MyApp

A full-stack application with backend API, frontend UI, and MongoDB Realm integration.

## 🚀 Quick Start

Get up and running with one command:

```bash
./scripts/start.sh
```

This will:
- Create environment file from template
- Start all services (PostgreSQL, MongoDB, Backend, Frontend)
- Run database migrations
- Seed admin user

Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 📋 Prerequisites

- Docker & Docker Compose
- Git

That's it! All other dependencies are containerized.

## 🏗️ Architecture

```
├── backend/          # Node.js/Express API with TypeScript
├── frontend/         # React application with Vite
├── scripts/          # Utility scripts for ops
├── docs/             # Documentation
└── docker-compose.yml
```

### Tech Stack

**Backend:**
- Node.js 20 with TypeScript
- Express.js for API
- Prisma ORM for PostgreSQL
- MongoDB driver for Realm
- JWT authentication
- Zod for validation

**Frontend:**
- React 18
- TypeScript
- Vite for build tooling

**Infrastructure:**
- PostgreSQL 15 (primary database)
- MongoDB 6 (for Realm)
- Docker & Docker Compose
- GitHub Actions for CI/CD

## 🛠️ Development

### Environment Setup

1. Copy environment template:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration (defaults work for development)

### Available Scripts

```bash
# Start all services (one-command startup)
./scripts/start.sh

# Stop all services
./scripts/stop.sh

# View logs
./scripts/logs.sh          # All services
./scripts/logs.sh backend  # Specific service

# Database operations
./scripts/migrate.sh       # Run migrations
./scripts/migrate.sh create # Create new migration
./scripts/migrate.sh reset  # Reset database
./scripts/seed.sh          # Seed admin user
```

### Manual Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild containers
docker-compose up -d --build

# Run backend commands
docker-compose exec backend npm run migrate
docker-compose exec backend npm run db:seed

# Access database
docker-compose exec postgres psql -U appuser -d appdb
docker-compose exec mongo mongosh realmdb
```

### Backend Development

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Create migration
npm run migrate:create

# Run migrations
npm run migrate:dev

# Seed database
npm run db:seed

# Start dev server
npm run dev

# Build
npm run build

# Lint
npm run lint
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# Build
npm run build

# Lint
npm run lint
```

## 🗃️ Database

### Migrations

Prisma handles database migrations. To create a new migration:

```bash
./scripts/migrate.sh create
# or manually:
cd backend && npx prisma migrate dev --name your_migration_name
```

To apply migrations in production:

```bash
./scripts/migrate.sh
# or manually:
cd backend && npx prisma migrate deploy
```

### Seeding

The seed script creates an admin user with credentials from `.env`:

```bash
./scripts/seed.sh
```

Default admin credentials (change in `.env`):
- Email: admin@example.com
- Password: admin123

## 🚀 Deployment

### Production Build

1. Set production environment variables
2. Build Docker images:

```bash
docker-compose -f docker-compose.prod.yml build
```

3. Run migrations:

```bash
docker-compose -f docker-compose.prod.yml run --rm backend npm run migrate
```

4. Seed initial data:

```bash
docker-compose -f docker-compose.prod.yml run --rm backend npm run db:seed
```

5. Start services:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables

**Required for Production:**
- `JWT_SECRET` - Strong random secret for JWT signing
- `POSTGRES_PASSWORD` - Secure database password
- `ADMIN_PASSWORD` - Secure admin password

See `.env.example` for all available options.

## 🧪 Testing & CI

### CI Pipeline

GitHub Actions automatically runs on push/PR:
- ✅ Lint backend & frontend
- ✅ Build backend & frontend
- ✅ Run database migrations
- ✅ Build Docker images

### Running Locally

```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test
```

## 📚 API Documentation

### Authentication

**POST /api/auth/register**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Returns JWT token for authenticated requests.

### Users

**GET /api/users** - List all users

**GET /api/users/:id** - Get user by ID

### Health Check

**GET /health** - Check API and database connectivity

## 🐛 Troubleshooting

### Port Already in Use

If ports 3000, 3001, 5432, or 27017 are in use:

1. Stop conflicting services
2. Or update ports in `.env`

### Database Connection Issues

```bash
# Check database status
docker-compose ps

# Restart databases
docker-compose restart postgres mongo

# View database logs
docker-compose logs postgres
docker-compose logs mongo
```

### Reset Everything

```bash
# Stop and remove all containers, volumes
docker-compose down -v

# Start fresh
./scripts/start.sh
```

## 📖 Additional Documentation

- [Deployment Guide](docs/DEPLOYMENT.md)
- [Operations Guide](docs/OPERATIONS.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Ensure tests pass: `./scripts/start.sh` and verify CI is green
4. Submit a pull request

## 📄 License

MIT
