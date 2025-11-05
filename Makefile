.PHONY: help setup start stop restart logs migrate seed build clean

help:
	@echo "Available commands:"
	@echo "  make setup    - Initial project setup"
	@echo "  make start    - Start all services (one-command startup)"
	@echo "  make stop     - Stop all services"
	@echo "  make restart  - Restart all services"
	@echo "  make logs     - View logs from all services"
	@echo "  make migrate  - Run database migrations"
	@echo "  make seed     - Seed database with admin user"
	@echo "  make build    - Build all Docker images"
	@echo "  make clean    - Clean up Docker resources"

setup:
	./scripts/setup.sh

start:
	./scripts/start.sh

stop:
	./scripts/stop.sh

restart: stop start

logs:
	./scripts/logs.sh

migrate:
	./scripts/migrate.sh

seed:
	./scripts/seed.sh

build:
	docker-compose build

clean:
	docker-compose down -v
	docker system prune -f
