#!/bin/bash

echo "Setting up Admin User Management System..."

if [ ! -f "backend/.env" ]; then
    echo "Creating backend .env file..."
    cp backend/.env.example backend/.env
    echo "✓ Created backend/.env"
    echo "⚠️  Please update DATABASE_URL and JWT_SECRET in backend/.env"
fi

if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo ""
    echo "Docker detected. Would you like to use Docker for development? (y/n)"
    read -r use_docker
    
    if [ "$use_docker" = "y" ]; then
        echo "Starting services with Docker..."
        docker-compose up -d postgres
        echo "Waiting for PostgreSQL to be ready..."
        sleep 5
        echo "✓ PostgreSQL is ready"
        echo ""
        echo "Services will be available at:"
        echo "  - Backend: http://localhost:3001"
        echo "  - Frontend: http://localhost:3000"
        echo "  - PostgreSQL: localhost:5432"
        echo ""
        echo "To start all services: docker-compose up"
        echo "To stop all services: docker-compose down"
        exit 0
    fi
fi

echo ""
echo "Installing dependencies..."

echo "Installing root dependencies..."
npm install

echo "Installing backend dependencies..."
cd backend && npm install && cd ..

echo "Installing frontend dependencies..."
cd frontend && npm install && cd ..

echo ""
echo "✓ Dependencies installed"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your database credentials"
echo "2. Create the PostgreSQL database: createdb admin_users_db"
echo "3. Seed the admin user: cd backend && npm run seed"
echo "4. Start the development servers: npm run dev"
echo ""
echo "The application will be available at:"
echo "  - Backend API: http://localhost:3001"
echo "  - Frontend: http://localhost:3000"
echo ""
echo "Default admin credentials:"
echo "  Email: admin@example.com"
echo "  Password: admin123"
