#!/bin/bash

# One-command startup script for development environment

set -e

echo "==================================="
echo "Starting Development Environment"
echo "==================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠ .env file not found. Running setup..."
    ./scripts/setup.sh
fi

echo ""
echo "Starting Docker containers..."
docker-compose up -d postgres mongo

echo ""
echo "Waiting for databases to be ready..."
sleep 5

echo ""
echo "Running database migrations..."
docker-compose run --rm backend npm run prisma:generate
docker-compose run --rm backend npm run migrate

echo ""
echo "Seeding admin user..."
docker-compose run --rm backend npm run db:seed

echo ""
echo "Starting all services..."
docker-compose up -d

echo ""
echo "==================================="
echo "Development environment is ready!"
echo "==================================="
echo ""
echo "Services:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001"
echo "  Health:   http://localhost:3001/health"
echo ""
echo "View logs with: docker-compose logs -f"
echo "Stop services:  docker-compose down"
echo ""
