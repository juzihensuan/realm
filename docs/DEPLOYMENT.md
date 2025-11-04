# Deployment Guide

This guide covers deploying the application to various environments.

## 📋 Pre-Deployment Checklist

- [ ] Update environment variables for production
- [ ] Set strong `JWT_SECRET`
- [ ] Set secure database passwords
- [ ] Configure domain/DNS settings
- [ ] Set up SSL certificates
- [ ] Configure backup strategy
- [ ] Set up monitoring and logging

## 🐳 Docker Deployment

### Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network

  mongo:
    image: mongo:6
    restart: always
    environment:
      MONGO_INITDB_DATABASE: ${MONGODB_DATABASE}
    volumes:
      - mongo_data:/data/db
    networks:
      - app-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: production
    restart: always
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      MONGODB_URI: ${MONGODB_URI}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - mongo
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      target: production
    restart: always
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    networks:
      - app-network
    volumes:
      - ./nginx/ssl:/etc/nginx/ssl:ro

volumes:
  postgres_data:
  mongo_data:

networks:
  app-network:
    driver: bridge
```

### Deployment Steps

1. **Prepare Environment**

```bash
# Copy production environment template
cp .env.example .env.production

# Edit with production values
nano .env.production
```

2. **Build Images**

```bash
docker-compose -f docker-compose.prod.yml build
```

3. **Run Migrations**

```bash
docker-compose -f docker-compose.prod.yml run --rm backend npm run migrate
```

4. **Seed Initial Data**

```bash
docker-compose -f docker-compose.prod.yml run --rm backend npm run db:seed
```

5. **Start Services**

```bash
docker-compose -f docker-compose.prod.yml up -d
```

6. **Verify Deployment**

```bash
# Check all services are running
docker-compose -f docker-compose.prod.yml ps

# Check logs
docker-compose -f docker-compose.prod.yml logs

# Test health endpoint
curl http://your-domain.com/health
```

## ☁️ Cloud Platform Deployments

### AWS ECS

1. **Build and push images to ECR**

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and tag images
docker build -t backend:latest ./backend
docker tag backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/backend:latest

# Push images
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/backend:latest
```

2. **Create RDS PostgreSQL instance**
3. **Create DocumentDB for MongoDB**
4. **Create ECS Task Definitions**
5. **Create ECS Services**
6. **Configure Application Load Balancer**

### Google Cloud Run

```bash
# Build and push to Google Container Registry
gcloud builds submit --tag gcr.io/PROJECT-ID/backend ./backend

# Deploy to Cloud Run
gcloud run deploy backend \
  --image gcr.io/PROJECT-ID/backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### DigitalOcean App Platform

1. Connect GitHub repository
2. Configure build settings:
   - Backend: `backend/Dockerfile`
   - Frontend: `frontend/Dockerfile`
3. Add managed PostgreSQL database
4. Add managed MongoDB database
5. Configure environment variables
6. Deploy

## 🔒 Security Considerations

### Environment Variables

Never commit sensitive data. Use secret management:

- **AWS**: AWS Secrets Manager
- **GCP**: Secret Manager
- **Azure**: Key Vault
- **Docker**: Docker Secrets

### SSL/TLS

Use Let's Encrypt for free SSL certificates:

```bash
# Install certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Update nginx config to use certificates
```

### Firewall Rules

```bash
# Allow only necessary ports
ufw allow 22/tcp   # SSH
ufw allow 80/tcp   # HTTP
ufw allow 443/tcp  # HTTPS
ufw enable
```

## 📊 Monitoring

### Health Checks

Set up automated health checks:

```bash
# Check API health
curl http://your-domain.com/health

# Expected response:
# {"status":"healthy","database":"connected"}
```

### Logging

Configure centralized logging:

- **ELK Stack**: Elasticsearch, Logstash, Kibana
- **Cloud Services**: CloudWatch, Stackdriver
- **SaaS**: Datadog, New Relic, Sentry

### Metrics

Monitor key metrics:
- Response times
- Error rates
- Database connections
- Memory usage
- CPU usage

## 🔄 Updates & Rollbacks

### Rolling Updates

```bash
# Pull latest changes
git pull origin main

# Rebuild images
docker-compose -f docker-compose.prod.yml build

# Run migrations
docker-compose -f docker-compose.prod.yml run --rm backend npm run migrate

# Rolling restart (zero downtime)
docker-compose -f docker-compose.prod.yml up -d --no-deps --build backend
docker-compose -f docker-compose.prod.yml up -d --no-deps --build frontend
```

### Rollback

```bash
# Revert to previous image version
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d

# Or rollback database migration
cd backend
npx prisma migrate resolve --rolled-back <migration-name>
```

## 💾 Backup Strategy

### Database Backups

**PostgreSQL:**

```bash
# Backup
docker-compose exec postgres pg_dump -U appuser appdb > backup.sql

# Restore
docker-compose exec -T postgres psql -U appuser appdb < backup.sql
```

**MongoDB:**

```bash
# Backup
docker-compose exec mongo mongodump --db realmdb --out /backup

# Restore
docker-compose exec mongo mongorestore --db realmdb /backup/realmdb
```

### Automated Backups

Set up cron job:

```bash
# Add to crontab
0 2 * * * /path/to/backup-script.sh
```

## 🧪 Staging Environment

Maintain a staging environment identical to production:

```bash
# Create staging environment file
cp .env.production .env.staging

# Deploy to staging
docker-compose -f docker-compose.staging.yml up -d
```

## 📞 Support

For deployment issues:
1. Check logs: `docker-compose logs`
2. Verify environment variables
3. Check database connectivity
4. Review firewall rules
5. Consult [Operations Guide](OPERATIONS.md)
