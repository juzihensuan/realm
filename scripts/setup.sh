#!/bin/bash

# Setup script for initial project setup

set -e

echo "==================================="
echo "Project Setup"
echo "==================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "✓ .env file created. Please update with your values."
else
    echo "✓ .env file already exists"
fi

echo ""
echo "==================================="
echo "Setup complete!"
echo "==================================="
echo ""
echo "Next steps:"
echo "1. Review and update .env file with your configuration"
echo "2. Run './scripts/start.sh' to start the development environment"
echo ""
