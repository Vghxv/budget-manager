#!/bin/bash

set -e  # Exit on error

echo "🛑 Stopping Docker containers..."
docker compose down
echo "🗑️  Removing Docker images and volumes..."
docker rmi budget-manager-bie-tjv-backend:latest 2>/dev/null || echo "   Image budget-manager-bie-tjv-backend:latest not found (may already be removed)"
docker rmi budget-manager-bie-tjv-frontend:latest 2>/dev/null || echo "   Image budget-manager-bie-tjv-frontend:latest not found (may already be removed)"
docker volume rm budget-manager-bie-tjv_postgres_data 2>/dev/null || echo "   Volume budget-manager-bie-tjv_postgres_data not found (may already be removed)"

echo "🔨 Building and starting Docker containers..."
docker compose up -d --build

echo "✅ Done! Containers are running."