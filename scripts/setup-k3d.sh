#!/bin/bash
set -e

CLUSTER_NAME="finance-cluster"

echo "=========================================="
echo "🔧 Setting up k3d Cluster: $CLUSTER_NAME"
echo "=========================================="

# Check if k3d is installed
if ! command -v k3d &> /dev/null; then
    echo "❌ Error: k3d is not installed. Please install it first."
    exit 1
fi

# Check if cluster already exists
if k3d cluster list | grep -q "$CLUSTER_NAME"; then
    echo "ℹ️ Cluster '$CLUSTER_NAME' already exists. Skipping creation."
else
    echo "🚀 Creating k3d cluster with Ingress port 80 mapped to localhost..."
    # Map host port 80 to k3d loadbalancer on port 80
    k3d cluster create "$CLUSTER_NAME" --port "80:80@loadbalancer" --agents 1
fi

echo "=========================================="
echo "🎯 k3d Cluster Setup Complete!"
echo "Now run ./scripts/deploy-k3d.sh to deploy the application."
echo "=========================================="
