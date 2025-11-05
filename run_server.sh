#!/bin/bash
# Quick start script for the API server

set -e

echo "Starting REST API Server..."
echo

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -q -r requirements.txt

# Generate OpenAPI spec
echo "Generating OpenAPI specification..."
python generate_openapi_spec.py

echo
echo "✅ Server is starting..."
echo
echo "Access the API documentation at:"
echo "  - Swagger UI: http://localhost:8000/docs"
echo "  - ReDoc: http://localhost:8000/redoc"
echo "  - OpenAPI JSON: http://localhost:8000/openapi.json"
echo
echo "Press Ctrl+C to stop the server"
echo

# Run the server
python main.py
