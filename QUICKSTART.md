# Quick Start Guide

Get up and running in 2 minutes!

## Prerequisites

- Docker & Docker Compose installed
- Git

## Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd myapp

# Start everything with one command
./scripts/start.sh
```

That's it! 🎉

## Access Your Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Default Admin Credentials

- **Email**: admin@example.com
- **Password**: admin123

⚠️ **Change these in production!** Edit `.env` file.

## Common Commands

```bash
# View logs
./scripts/logs.sh

# Stop services
./scripts/stop.sh

# Restart services
./scripts/start.sh

# Run migrations
./scripts/migrate.sh

# Re-seed database
./scripts/seed.sh

# Check health
./scripts/health-check.sh
```

## Using Make (Alternative)

```bash
make start        # Start all services
make stop         # Stop all services
make logs         # View logs
make migrate      # Run migrations
make seed         # Seed database
```

## Troubleshooting

### Services won't start

```bash
# Stop everything and try again
./scripts/stop.sh
./scripts/start.sh
```

### Port already in use

Edit `.env` and change ports:
```
FRONTEND_PORT=3001
BACKEND_PORT=3002
```

### Database issues

```bash
# Reset everything (WARNING: deletes data)
docker-compose down -v
./scripts/start.sh
```

## Next Steps

- Read the [Full Documentation](README.md)
- Check the [Operations Guide](docs/OPERATIONS.md)
- Review [Deployment Guide](docs/DEPLOYMENT.md)
- See [Contributing Guidelines](CONTRIBUTING.md)

## Need Help?

- Check logs: `./scripts/logs.sh`
- Run health check: `./scripts/health-check.sh`
- Review documentation in `docs/` folder
