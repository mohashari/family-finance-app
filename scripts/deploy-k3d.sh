#!/bin/bash
set -e

# Disable BuildKit if standard docker builds fail with IPv6 network/pull timeouts
export DOCKER_BUILDKIT=0

CLUSTER_NAME="finance-cluster"

echo "=========================================="
echo "🏗️ Building Application Images"
echo "=========================================="

echo "📦 Building Backend..."
docker build -t family-finance-backend:latest ./backend

echo "📦 Building Frontend..."
docker build -t family-finance-frontend:latest ./frontend

echo "=========================================="
echo "📥 Importing Images to k3d Cluster"
echo "=========================================="
k3d image import family-finance-backend:latest -c "$CLUSTER_NAME"
k3d image import family-finance-frontend:latest -c "$CLUSTER_NAME"

echo "=========================================="
echo "🚀 Applying Kubernetes Manifests"
echo "=========================================="
kubectl apply -f k8s/finance-app.yaml

echo "=========================================="
echo "⏳ Waiting for Deployments to Rollout"
echo "=========================================="
kubectl rollout status deployment/backend-deployment -n finance-app
kubectl rollout status deployment/frontend-deployment -n finance-app

echo "=========================================="
echo "🎉 Deployment Completed Successfully!"
echo "=========================================="
echo "To access the web app, make sure to add this entry to your /etc/hosts file:"
echo "👉 127.0.0.1 finance.local"
echo ""
echo "You can check or add it by running:"
echo "echo \"127.0.0.1 finance.local\" | sudo tee -a /etc/hosts"
echo ""
echo "Then visit: http://finance.local in your browser 🚀"
echo "=========================================="
