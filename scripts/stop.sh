#!/bin/bash

# Stop all services

set -e

echo "==================================="
echo "Stopping Services"
echo "==================================="

docker-compose down

echo ""
echo "✓ All services stopped"
