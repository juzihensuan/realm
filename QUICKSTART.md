# Quick Start Guide

## Option 1: Docker (Recommended)

The easiest way to get started:

```bash
# Start all services
docker-compose up

# In a new terminal, seed the admin user
docker-compose exec backend npm run seed
```

Access the application at http://localhost:3000

Login with:
- Email: `admin@example.com`
- Password: `admin123`

## Option 2: Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL 12+

### Setup

1. Run the setup script:
```bash
./setup.sh
```

2. Create the database:
```bash
createdb admin_users_db
```

3. Update `backend/.env` with your database credentials

4. Seed the admin user:
```bash
cd backend
npm run seed
cd ..
```

5. Start the development servers:
```bash
npm run dev
```

Access the application at http://localhost:3000

Login with:
- Email: `admin@example.com`
- Password: `admin123`

## Features to Try

1. **Search Users**: Use the search bar to filter by email or username
2. **Create User**: Click "Create User" to add a new user
3. **Edit User**: Click "Edit" on any user to update their details
4. **Manage Roles**: Change user roles between Admin, Moderator, and User
5. **Set Quotas**: Assign quota and rate limits to users
6. **View Details**: Click "View" to see complete user information
7. **Delete User**: Remove users (except your own account)

## API Endpoints

Test the API directly:

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Get users (replace TOKEN with the token from login)
curl http://localhost:3001/api/users \
  -H "Authorization: Bearer TOKEN"
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in `backend/.env`
- Verify database exists: `psql -l`

### Port Already in Use
- Backend (3001): Change PORT in `backend/.env`
- Frontend (3000): Change port in `frontend/vite.config.ts`

### Cannot Login
- Run seed script again: `cd backend && npm run seed`
- Check backend logs for errors
- Verify database has users: `psql admin_users_db -c "SELECT * FROM users;"`
