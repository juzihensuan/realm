# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-01

### Added

#### Infrastructure
- Docker Compose setup for local development
- Production Docker Compose configuration
- Health checks for all services
- Multi-stage Dockerfiles for backend and frontend

#### Backend
- Node.js/Express API with TypeScript
- PostgreSQL database with Prisma ORM
- MongoDB integration for Realm support
- JWT-based authentication
- User management API endpoints
- Database migration system
- Admin user seeding script

#### Frontend
- React 18 application with TypeScript
- Vite build tooling
- API health check integration
- Production-ready Nginx configuration

#### DevOps & Tooling
- One-command startup script (`./scripts/start.sh`)
- Database migration scripts
- Database seeding scripts
- Service management scripts (stop, logs)
- GitHub Actions CI pipeline
- Automated testing in CI
- Docker image building in CI

#### Documentation
- Comprehensive README with quick start guide
- Deployment guide for multiple platforms
- Operations guide for day-to-day maintenance
- Contributing guidelines
- Environment variable templates

#### Developer Experience
- ESLint and Prettier configuration
- Hot-reload for development
- Convenient Makefile commands
- Root package.json with workspace scripts

### Security
- Environment variable templates with secure defaults
- JWT secret configuration
- Password hashing with bcrypt
- PostgreSQL and MongoDB authentication

[1.0.0]: https://github.com/yourusername/myapp/releases/tag/v1.0.0
