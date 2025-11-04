#!/bin/bash

# Health check script to verify all services are running correctly

set -e

echo "==================================="
echo "Service Health Check"
echo "==================================="

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

check_service() {
    local service=$1
    local url=$2
    
    echo -n "Checking $service... "
    
    if curl -s -f "$url" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Healthy${NC}"
        return 0
    else
        echo -e "${RED}✗ Unhealthy${NC}"
        return 1
    fi
}

check_docker() {
    local container=$1
    
    echo -n "Checking $container container... "
    
    if docker-compose ps | grep -q "$container.*Up"; then
        echo -e "${GREEN}✓ Running${NC}"
        return 0
    else
        echo -e "${RED}✗ Not running${NC}"
        return 1
    fi
}

# Check Docker containers
echo ""
echo "Docker Containers:"
check_docker "postgres" || true
check_docker "mongo" || true
check_docker "backend" || true
check_docker "frontend" || true

# Check HTTP endpoints
echo ""
echo "HTTP Endpoints:"
check_service "Backend API" "http://localhost:3001/health" || true
check_service "Frontend" "http://localhost:3000" || true

# Check database connectivity
echo ""
echo "Database Connectivity:"
echo -n "Checking PostgreSQL... "
if docker-compose exec -T postgres pg_isready -U appuser > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Connected${NC}"
else
    echo -e "${RED}✗ Connection failed${NC}"
fi

echo -n "Checking MongoDB... "
if docker-compose exec -T mongo mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Connected${NC}"
else
    echo -e "${RED}✗ Connection failed${NC}"
fi

echo ""
echo "==================================="
echo "Health check complete"
echo "==================================="
