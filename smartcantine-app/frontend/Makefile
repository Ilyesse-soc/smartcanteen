# ============================================================
# SmartCanteen — Makefile
# ============================================================

.PHONY: help up down logs build migrate shell-api shell-db backup-db restore-db prod prod-down prod-logs clean

COMPOSE = docker compose
COMPOSE_PROD = docker compose -f docker-compose.yml
BACKUP_DIR = ./backups
TIMESTAMP = $(shell date +%Y%m%d_%H%M%S)

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ── Development ────────────────────────────────────────────

up: ## Start all services in dev mode (hot reload, ports exposed)
	$(COMPOSE) up -d --build
	@echo "\n✅ Dev environment ready"
	@echo "   Frontend: http://localhost:3000"
	@echo "   API:      http://localhost:8000"
	@echo "   API docs: http://localhost:8000/docs"
	@echo "   MariaDB:  localhost:3306"

down: ## Stop all services
	$(COMPOSE) down

logs: ## Tail logs for all services
	$(COMPOSE) logs -f

logs-api: ## Tail API logs only
	$(COMPOSE) logs -f api

logs-db: ## Tail MariaDB logs only
	$(COMPOSE) logs -f mariadb

build: ## Rebuild all images
	$(COMPOSE) build --no-cache

# ── Production ─────────────────────────────────────────────

prod: ## Start production stack (nginx, no hot reload)
	$(COMPOSE_PROD) up -d --build
	@echo "\n✅ Production environment ready"
	@echo "   App: http://localhost"

prod-down: ## Stop production stack
	$(COMPOSE_PROD) down

prod-logs: ## Tail production logs
	$(COMPOSE_PROD) logs -f

# ── Database ───────────────────────────────────────────────

migrate: ## Execute SQL migration scripts against the running DB
	$(COMPOSE) exec mariadb sh -c \
		'mariadb -u root -p$$MARIADB_ROOT_PASSWORD $$MARIADB_DATABASE < /docker-entrypoint-initdb.d/001_init_schema.sql'
	@echo "✅ Migration complete"

shell-api: ## Open a shell in the API container
	$(COMPOSE) exec api /bin/sh

shell-db: ## Open a MariaDB CLI session
	$(COMPOSE) exec mariadb sh -c \
		'mariadb -u root -p$$MARIADB_ROOT_PASSWORD $$MARIADB_DATABASE'

backup-db: ## Backup the database to ./backups/
	@mkdir -p $(BACKUP_DIR)
	$(COMPOSE) exec mariadb sh -c \
		'mariadb-dump -u root -p$$MARIADB_ROOT_PASSWORD $$MARIADB_DATABASE' \
		> $(BACKUP_DIR)/smartcanteen_$(TIMESTAMP).sql
	@echo "✅ Backup saved to $(BACKUP_DIR)/smartcanteen_$(TIMESTAMP).sql"

restore-db: ## Restore from latest backup (or pass FILE=path)
	@if [ -z "$(FILE)" ]; then \
		FILE=$$(ls -t $(BACKUP_DIR)/smartcanteen_*.sql 2>/dev/null | head -1); \
		if [ -z "$$FILE" ]; then echo "❌ No backup found in $(BACKUP_DIR)/"; exit 1; fi; \
		echo "Restoring from: $$FILE"; \
		cat "$$FILE" | $(COMPOSE) exec -T mariadb sh -c \
			'mariadb -u root -p$$MARIADB_ROOT_PASSWORD $$MARIADB_DATABASE'; \
	else \
		echo "Restoring from: $(FILE)"; \
		cat "$(FILE)" | $(COMPOSE) exec -T mariadb sh -c \
			'mariadb -u root -p$$MARIADB_ROOT_PASSWORD $$MARIADB_DATABASE'; \
	fi
	@echo "✅ Restore complete"

# ── Cleanup ────────────────────────────────────────────────

clean: ## Remove all containers, volumes, and images
	$(COMPOSE) down -v --rmi all --remove-orphans
	@echo "✅ Cleaned up"

status: ## Show status of all services
	$(COMPOSE) ps
