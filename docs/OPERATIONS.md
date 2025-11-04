# Operations Guide

Day-to-day operations and maintenance guide.

## 🚀 Common Operations

### Starting Services

```bash
# One-command startup (recommended for dev)
./scripts/start.sh

# Manual startup
docker-compose up -d

# Start specific service
docker-compose up -d backend
```

### Stopping Services

```bash
# Stop all services
./scripts/stop.sh
# or
docker-compose down

# Stop but keep volumes
docker-compose stop

# Stop and remove volumes (DESTRUCTIVE)
docker-compose down -v
```

### Viewing Logs

```bash
# All services
./scripts/logs.sh

# Specific service
./scripts/logs.sh backend
./scripts/logs.sh frontend
./scripts/logs.sh postgres
./scripts/logs.sh mongo

# Last 100 lines
docker-compose logs --tail=100

# Follow logs in real-time
docker-compose logs -f backend
```

## 🗃️ Database Operations

### Migrations

**Create Migration:**

```bash
./scripts/migrate.sh create
# or
cd backend && npx prisma migrate dev --name migration_name
```

**Apply Migrations:**

```bash
./scripts/migrate.sh
# or
docker-compose exec backend npm run migrate
```

**Reset Database (DESTRUCTIVE):**

```bash
./scripts/migrate.sh reset
```

### Seeding Data

**Seed Admin User:**

```bash
./scripts/seed.sh
# or
docker-compose exec backend npm run db:seed
```

**Custom Seed:**

Create seed script in `backend/src/scripts/` and run:

```bash
docker-compose exec backend tsx src/scripts/your-seed.ts
```

### Database Access

**PostgreSQL:**

```bash
# Connect to database
docker-compose exec postgres psql -U appuser -d appdb

# Common commands:
\dt              # List tables
\d users         # Describe table
SELECT * FROM users;
\q               # Quit
```

**MongoDB:**

```bash
# Connect to database
docker-compose exec mongo mongosh realmdb

# Common commands:
show collections
db.collectionName.find()
db.collectionName.countDocuments()
exit
```

### Database Backups

**PostgreSQL Backup:**

```bash
# Create backup
docker-compose exec postgres pg_dump -U appuser appdb > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
docker-compose exec -T postgres psql -U appuser appdb < backup_20240101_120000.sql
```

**MongoDB Backup:**

```bash
# Create backup
docker-compose exec mongo mongodump --db realmdb --out /tmp/backup
docker-compose cp mongo:/tmp/backup ./mongo_backup_$(date +%Y%m%d_%H%M%S)

# Restore backup
docker-compose cp ./mongo_backup_20240101_120000 mongo:/tmp/restore
docker-compose exec mongo mongorestore --db realmdb /tmp/restore/realmdb
```

## 🔍 Monitoring & Debugging

### Health Checks

```bash
# API health
curl http://localhost:3001/health

# Expected response:
# {"status":"healthy","database":"connected"}
```

### Container Status

```bash
# List running containers
docker-compose ps

# Container resource usage
docker stats

# Container details
docker-compose logs backend
docker-compose exec backend sh
```

### Performance Monitoring

```bash
# Database connections
docker-compose exec postgres psql -U appuser -d appdb -c "SELECT count(*) FROM pg_stat_activity;"

# MongoDB stats
docker-compose exec mongo mongosh --eval "db.serverStatus()"
```

### Debug Mode

**Backend Debug:**

```bash
# Run backend in debug mode
docker-compose run --rm -p 3001:3001 -p 9229:9229 backend npm run dev
```

## 🛠️ Maintenance Tasks

### Update Dependencies

**Backend:**

```bash
cd backend
npm update
npm audit fix
```

**Frontend:**

```bash
cd frontend
npm update
npm audit fix
```

### Rebuild Containers

```bash
# Rebuild all
docker-compose build --no-cache

# Rebuild specific service
docker-compose build --no-cache backend

# Deploy rebuilt containers
docker-compose up -d --build
```

### Clean Up Docker Resources

```bash
# Remove stopped containers
docker-compose rm

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove everything (CAREFUL!)
docker system prune -a --volumes
```

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3000
lsof -i :3001
lsof -i :5432
lsof -i :27017

# Kill process
kill -9 <PID>

# Or change port in .env
```

### Database Connection Failed

```bash
# Check database is running
docker-compose ps postgres mongo

# Check database logs
docker-compose logs postgres
docker-compose logs mongo

# Restart database
docker-compose restart postgres mongo

# Verify connection string in .env
```

### Container Won't Start

```bash
# Check logs
docker-compose logs <service-name>

# Remove and recreate
docker-compose rm <service-name>
docker-compose up -d <service-name>

# Check Dockerfile
docker-compose build --no-cache <service-name>
```

### Out of Disk Space

```bash
# Check disk usage
df -h

# Clean Docker resources
docker system prune -a --volumes

# Clean application logs
docker-compose exec backend rm -rf logs/*
```

### Migration Failed

```bash
# Check migration status
cd backend && npx prisma migrate status

# Resolve migration issues
npx prisma migrate resolve --rolled-back <migration-name>

# Force migration
npx prisma migrate deploy --force
```

## 📊 Logs Management

### Log Rotation

Configure log rotation to prevent disk space issues:

```bash
# Create logrotate config
sudo nano /etc/logrotate.d/docker-compose

# Add configuration:
/var/lib/docker/containers/*/*.log {
  rotate 7
  daily
  compress
  missingok
  delaycompress
  copytruncate
}
```

### Export Logs

```bash
# Export logs to file
docker-compose logs > logs_$(date +%Y%m%d_%H%M%S).txt

# Export specific service
docker-compose logs backend > backend_logs.txt
```

## 🔐 Security Operations

### Rotate Secrets

1. Update `.env` with new secrets
2. Restart services:

```bash
docker-compose down
docker-compose up -d
```

### User Management

**Create Admin User:**

```bash
docker-compose exec backend tsx -e "
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
const password = await bcrypt.hash('newpassword', 10);
await prisma.user.create({
  data: { email: 'new@admin.com', password, firstName: 'New', lastName: 'Admin', role: 'ADMIN' }
});
"
```

**Reset Password:**

```bash
# Use the seed script with custom credentials
ADMIN_EMAIL=user@example.com ADMIN_PASSWORD=newpass docker-compose exec backend npm run db:seed
```

## 📈 Scaling

### Horizontal Scaling

```bash
# Scale backend instances
docker-compose up -d --scale backend=3

# Requires load balancer configuration
```

### Vertical Scaling

Update docker-compose.yml:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G
```

## 🔄 Updates

### Application Updates

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose build
docker-compose up -d

# Run migrations
./scripts/migrate.sh
```

### Database Updates

```bash
# Create backup first!
docker-compose exec postgres pg_dump -U appuser appdb > backup.sql

# Run migrations
./scripts/migrate.sh

# Verify application works
# If issues, restore backup
```

## 📞 Emergency Procedures

### Service Down

1. Check logs: `docker-compose logs <service>`
2. Restart service: `docker-compose restart <service>`
3. If persists, rebuild: `docker-compose up -d --build <service>`
4. Check dependencies (databases)

### Data Corruption

1. Stop services: `docker-compose down`
2. Restore from latest backup
3. Verify data integrity
4. Restart services: `docker-compose up -d`

### Complete System Failure

```bash
# Stop everything
docker-compose down

# Restore from backups
./restore-database.sh

# Start fresh
./scripts/start.sh

# Verify health
curl http://localhost:3001/health
```

## 📝 Runbooks

### Daily Checks

- [ ] Check service health: `curl http://localhost:3001/health`
- [ ] Review logs for errors: `./scripts/logs.sh`
- [ ] Check disk space: `df -h`
- [ ] Verify backups completed

### Weekly Maintenance

- [ ] Update dependencies: `npm update`
- [ ] Review and rotate logs
- [ ] Test backup restoration
- [ ] Review security updates

### Monthly Tasks

- [ ] Full backup verification
- [ ] Security audit: `npm audit`
- [ ] Performance review
- [ ] Update documentation

## 🆘 Getting Help

For issues not covered here:

1. Check application logs
2. Check database connectivity
3. Verify environment variables
4. Review [Deployment Guide](DEPLOYMENT.md)
5. Check GitHub issues
6. Contact development team
