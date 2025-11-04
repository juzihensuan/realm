#!/bin/bash

# Seed database with admin user

set -e

echo "==================================="
echo "Seeding Database"
echo "==================================="

echo "Creating admin user..."
docker-compose run --rm backend npm run db:seed

echo ""
echo "✓ Seeding complete"
