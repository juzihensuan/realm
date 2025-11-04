#!/bin/bash

# Run database migrations

set -e

echo "==================================="
echo "Running Database Migrations"
echo "==================================="

if [ "$1" == "create" ]; then
    echo "Creating new migration..."
    docker-compose run --rm backend npm run migrate:create
elif [ "$1" == "reset" ]; then
    echo "⚠ WARNING: This will reset your database!"
    read -p "Are you sure? (yes/no): " confirm
    if [ "$confirm" == "yes" ]; then
        docker-compose run --rm backend npm run db:reset
        echo "✓ Database reset complete"
    else
        echo "Cancelled"
        exit 0
    fi
else
    echo "Applying migrations..."
    docker-compose run --rm backend npm run migrate
fi

echo ""
echo "✓ Migration complete"
